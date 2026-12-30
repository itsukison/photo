import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

// Exercise the actual route handlers with local doubles, no environment files,
// database connections, outgoing notifications or payment provider calls.
function handler(path, overrides) {
  const source=readFileSync(new URL('../app/api/'+path+'/route.ts',import.meta.url),'utf8');
  const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const out={};
  const modules={'next/server':{NextResponse:Response},'@/lib/booking-email':{},'@/lib/refund-email':{},...overrides};
  new Function('require','exports','console',js)(id=>{
    assert.ok(id in modules,id);
    return modules[id];
  },out,{error(){}});
  return out.POST;
}

test('a conflicting paid move expires its unused session and never returns a payment link',async()=>{
  const expired=[];
  const db={
    auth:{getUser:async()=>({data:{user:{id:'guest'}}})},
    from:()=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:{reference:'example'}})})})}),
    rpc:async fn=>fn==='get_booking_policy'?{data:{can_reschedule_paid:true,reschedule_fee_amount_cents:100}}:{error:{message:'NO_AVAILABILITY'}},
  };
  const post=handler('bookings/[id]/reschedule',{
    '@/lib/supabase-server':{getUserSupabase:()=>db},
    '@/lib/stripe':{stripe:{checkout:{sessions:{
      create:async()=>({id:'checkout',url:'unavailable'}),expire:async id=>expired.push(id),
    }}}},
  });
  const req=new Request('http://localhost/',{method:'POST',body:JSON.stringify({newDate:'2099-02-06',newStartMinutes:660})});
  const response=await post(req,{params:Promise.resolve({id:'booking'})});
  assert.equal(response.status,409);
  assert.equal((await response.json()).url,undefined);
  assert.deepEqual(expired,['checkout']);
});

test('signed reschedule webhook retries failed moves and expires only the matching hold',async()=>{
  let duplicate=false,attempts=0,fail=true;
  const filters=[];
  const session={id:'session',payment_status:'paid',metadata:{kind:'reschedule_fee',booking_id:'booking',new_date:'2099-02-06',new_start_minutes:'660'}};
  const event={id:'event',type:'checkout.session.completed',data:{object:session}};
  const anon={rpc:async fn=>{
    if(fn==='record_stripe_event')return {data:!duplicate};
    assert.equal(fn,'complete_paid_reschedule');
    attempts++;
    return {error:fail?{message:'PAID_MOVE_REVIEW_REQUIRED'}:null};
  }};
  const admin={from:()=>({update:fields=>{
    assert.equal(fields.reschedule_session_id,null);
    return {eq(key,value){filters.push([key,value]);return this;}};
  }})};
  const post=handler('webhooks/stripe',{
    '@/lib/stripe':{STRIPE_WEBHOOK_SECRET:'fixture',stripe:{webhooks:{constructEvent:()=>event}}},
    '@/lib/supabase-server':{getAnonSupabase:()=>anon,getAdminSupabase:()=>admin},
  });
  const invoke=async(signed=true)=>(await post(new Request('http://localhost/',{method:'POST',headers:signed?{'stripe-signature':'fixture'}:{}}))).status;
  assert.equal(await invoke(false),400);
  assert.equal(attempts,0);
  assert.equal(await invoke(),500);
  duplicate=true;fail=false;
  assert.equal(await invoke(),200);
  assert.equal(attempts,2);
  session.payment_status='unpaid';
  assert.equal(await invoke(),200);
  assert.equal(attempts,2);
  event.type='checkout.session.expired';
  assert.equal(await invoke(),200);
  assert.deepEqual(filters,[['id','booking'],['reschedule_session_id','session']]);
});
