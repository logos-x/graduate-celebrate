import { test } from 'node:test';
import assert from 'node:assert/strict';
import {rsvpSchema,wishSchema} from '../lib/validation.ts';
const base={id:'2d0fc693-6585-4f6c-84e4-a5444d8e666c',name:'Cô Lan',attending:'yes',guests:2};
test('RSVP trims name and accepts missing optional fields',()=>{const v=rsvpSchema.parse({...base,name:'  Cô Lan  '});assert.equal(v.name,'Cô Lan');assert.equal(v.contact,'');});
test('rejects invalid attendance, fractional/excess guests and malformed request IDs',()=>{for(const patch of [{attending:'maybe'},{guests:0},{guests:6},{guests:1.5},{id:'not-a-uuid'},{name:' '}])assert.equal(rsvpSchema.safeParse({...base,...patch}).success,false);});
test('honeypot prevents filled bot submissions',()=>assert.equal(rsvpSchema.safeParse({...base,website:'https://spam.example'}).success,false));
test('wish rejects blank, short and oversized messages',()=>{for(const message of ['','  ','abc','x'.repeat(1001)])assert.equal(wishSchema.safeParse({id:base.id,name:base.name,message}).success,false);});
test('wish accepts Vietnamese and preserves text safely as plain text',()=>{const text='Chúc Hiền một khởi đầu thật rực rỡ!';assert.equal(wishSchema.parse({id:base.id,name:base.name,message:text}).message,text);});
