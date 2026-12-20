import assert from 'node:assert/strict'
import { test } from 'node:test'
import { leadSchema } from '../src/services/paid-audit-contract'
const input={submissionId:'0e0d40fd-98ea-4f15-97b9-9edee87bd444',fullName:'Test Owner',email:'test@example.test',websiteUrl:'example.test',consent:false}
test('existing audit source remains the default and HVAC is independently identifiable',()=>{
 assert.equal(leadSchema.parse(input).landingPage,'/free-website-audit')
 assert.equal(leadSchema.parse({...input,landingPage:'/hvac-lead-recovery'}).landingPage,'/hvac-lead-recovery')
 assert.equal(leadSchema.safeParse({...input,landingPage:'/arbitrary'}).success,false)
})
