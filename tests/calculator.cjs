const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const src = fs.readFileSync(__dirname + '/../js/site.js', 'utf8');
const fields = {}, copy = {};
const document = {getElementById(id) {
  return fields[id] ??= {
    addEventListener(_, fn) { this.change = () => fn({target: this}); },
    closest() { return {previousElementSibling: {querySelector: () => copy}}; }
  };
}};
const field = name => document.getElementById('calc-' + name);
const initial = {start:'5972392', end:'60884986', gib:'100', name:'linux',
                 guid:'12345678-abcd-4567-abcd-123456789abc'};
for (const [key,value] of Object.entries(initial)) field(key).value = value;
vm.runInNewContext(src.slice(src.indexOf('var calc ='), src.lastIndexOf('})();')), {document});
function confirm() { field('confirm').checked = true; field('confirm').change(); }
assert.equal(copy.disabled, true);
for (const [key,value] of [['end',''], ['start','1e6'], ['gib','18.2'], ['guid',''],
                           ['guid','USERDATA_TYPE'], ['name','userdata'], ['end','99999999999999999999']]) {
  confirm();
  assert.match(field('cmd').textContent, /16:5972392:34408442/);
  assert.equal(copy.disabled, false);
  field(key).value = value;
  field(key).change();
  assert.equal(field('cmd').textContent, '');
  confirm();
  assert.equal(copy.disabled, true);
  field(key).value = initial[key];
  field(key).change();
  assert.equal(copy.disabled, true);
}
