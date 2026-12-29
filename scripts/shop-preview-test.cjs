const fs = require('fs');
const vm = require('vm');
const assert = require('assert/strict');

class Element {
  constructor(tag,id=''){
    this.tagName=tag;this.id=id;this.children=[];this.attrs={};
    this.listeners={};this._textContent='';this.value='';this.className='';
  }
  set textContent(s){this._textContent=String(s);this.children=[];}
  get textContent(){return this._textContent+this.children.map(c=>c.textContent).join('');}
  append(...els){this.children.push(...els);}
  replaceChildren(...els){this.children=els;this._textContent='';}
  setAttribute(k,v){this.attrs[k]=String(v);}
  addEventListener(k,fn){this.listeners[k]=fn;}
  fire(k){this.listeners[k]({preventDefault(){}});}
}
const find=(root,fn)=>fn(root)?root:root.children.map(c=>find(c,fn)).find(Boolean);
function setup(stored = new Map()){
  const elements = Object.fromEntries(['catalog','cart-items','cart-count','subtotal','cart-status','product-count'].map(id=>[id,new Element('div',id)]));
  const document = {
    createElement:tag=>new Element(tag),
    getElementById:id=>elements[id],
    addEventListener:(type,fn)=>fn()
  };
  const localStorage = {getItem:k=>stored.get(k)??null,setItem:(k,v)=>stored.set(k,v)};
  vm.runInNewContext(fs.readFileSync(require('path').join(__dirname,'../js/shop.js'),'utf8'),{
    document,localStorage,Option:class extends Element{constructor(label,value){super('option');this.textContent=label;this.value=value;}}
  });
  return {elements,stored};
}
let {elements,stored}=setup();
let product=elements.catalog.children[0];
const size=find(product,e=>e.id==='official-logo-tee-size');
const qty=find(product,e=>e.id==='official-logo-tee-qty');
const form=find(product,e=>e.tagName==='form');
const price=find(product,e=>e.className==='shop-price');
assert.deepEqual(size.children.map(e=>e.textContent),['Choose a size','S — $29.99','M — $29.99','L — $29.99','XL — $29.99','2XL — $31.99','3XL — $33.99','4XL — $35.99','5XL — $37.99']);
assert.equal(elements.subtotal.textContent,'$0.00');
form.fire('submit');
assert.equal(elements.subtotal.textContent,'$0.00');
size.value='L'; size.fire('change'); assert.equal(price.textContent,'$29.99 USD');
qty.value='2'; form.fire('submit');
assert.equal(elements.subtotal.textContent,'$59.98');
size.value='5XL'; size.fire('change');assert.equal(price.textContent,'$37.99 USD');
qty.value='1';form.fire('submit');
assert.equal(elements.subtotal.textContent,'$97.97');assert.equal(elements['cart-count'].textContent,'3');
const back=find(product,e=>e.attrs['aria-label']==='View back');back.fire('click');
assert.equal(find(product,e=>e.className==='shop-product-photo').src,'images/shop/official-logo-tee-back.webp');
assert.equal(back.attrs['aria-pressed'],'true');
({elements}=setup(stored));assert.equal(elements.subtotal.textContent,'$97.97');
const remove=find(elements['cart-items'],e=>e.attrs['aria-label']?.endsWith(', 5XL')&&e.className==='shop-remove');remove.fire('click');
assert.equal(elements.subtotal.textContent,'$59.98');
find(elements['cart-items'],e=>e.attrs['aria-label']?.startsWith('Decrease quantity')).fire('click');
assert.equal(elements.subtotal.textContent,'$29.99');
find(elements['cart-items'],e=>e.attrs['aria-label']?.startsWith('Increase quantity')).fire('click');
assert.equal(elements.subtotal.textContent,'$59.98');
const corrupt=new Map([['ghostlineShopPreviewCartV1',JSON.stringify([{id:'official-logo-tee',size:'NOT_FOUND',quantity:123},{id:'official-logo-tee',size:'S',quantity:999},{id:'official-logo-tee',size:'M',quantity:-2}])]]);
assert.equal(setup(corrupt).elements['cart-count'].textContent,'99');
console.log('PASS: all eight price options; required variant; mixed sizes; price update; three-item total; gallery; persistent cart; remove and quantity controls; malformed data handling.');
