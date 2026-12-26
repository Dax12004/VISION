// Minimal DOM for business/auth regression tests. Browser checks exercise layout separately.
class Element {
 constructor(tag='div'){this.tag=tag;this.children=[];this.value='';this.textContent='';this.hidden=false;this.elements=[];this.dataset={};this.attributes={};const classes=new Set();this.classList={toggle:(name,force)=>{const add=force===undefined?!classes.has(name):force;if(add)classes.add(name);else classes.delete(name);return add;},contains:name=>classes.has(name),add:name=>classes.add(name),remove:name=>classes.delete(name)};}
 append(...items){this.children.push(...items);}
 replaceChildren(...items){this.children=items;}
 setAttribute(name,value){this.attributes[name]=String(value);}
 removeAttribute(name){delete this.attributes[name];}
 getAttribute(name){return this.attributes[name]??null;}
 showModal(){this.open=true;} close(){this.open=false;} click(){this.onclick?.();} focus(){}
}
function documentMock(get){return {documentElement:{dataset:{}},body:new Element('body'),getElementById:get,createElement:tag=>new Element(tag),querySelectorAll:selector=>selector==='.table th'?Array.from({length:5},()=>new Element('th')):[]};}
module.exports={Element,documentMock};
