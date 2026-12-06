import test from "node:test";import assert from "node:assert/strict";
import {sharpenLuminance} from "../js/ww1-research-hd.mjs";
test("flat art is unchanged, sharpening bounded, alpha unchanged and input not mutated",()=>{
 const flat=new Uint8ClampedArray(3*3*4);for(let i=0;i<flat.length;i+=4){flat.set([90,120,150,255],i)}
 assert.deepEqual(sharpenLuminance(flat,3,3),flat);
 const src=new Uint8ClampedArray(flat);src.set([150,180,210,220],16);
 const before=new Uint8ClampedArray(src),out=sharpenLuminance(src,3,3);
 assert.deepEqual(src,before);assert.ok(out[16]>src[16]);assert.ok(out[16]-src[16]<=12);
 assert.equal(out[19],220);assert.equal(out[16]-src[16],out[17]-src[17]);assert.equal(out[0],src[0]);
});
