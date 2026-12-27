const test=require('node:test');
const assert=require('node:assert/strict');
const {dateOK,trip,filters,city}=require('../src/rules');
const sample={departureCity:'El Jadida',arrivalCity:'CASABLANCA',departureAt:'2099-05-01T10:00:00Z',price:45,seatsAvailable:3};
for(const [k,v] of Object.entries({price:-1,departureAt:'2001-01-01T09:00:00Z',departureCity:42,arrivalCity:' EL jadida ',seatsAvailable:7}))
 test('rejet '+k,()=>assert.equal(trip({...sample,[k]:v}),null));
test('normalisation',()=>assert.equal(city('  bÉni   mellal '),'Béni Mellal'));
test('trajet',()=>assert.equal(trip(sample)[1],'Casablanca'));
test('gratuit',()=>assert.equal(trip({...sample,price:0})[3],0));
test('année bissextile',()=>assert.equal(dateOK('2028-02-29'),true));
test('filtrage',()=>assert.deepEqual(filters({departure:'rabat',arrival:' FÈS ',maxPrice:'0',seats:'6'}),['Rabat','Fès',null,'0','6']));
for(const [k,v] of [['date','2026-02-30'],['date','2026-04-31'],['date','0000-00-00'],['arrival',['Paris']],['maxPrice','NaN'],['maxPrice','-1'],['seats','7'],['seats','0'],['seats','1.5']])
 test(k+' '+v,()=>assert.equal(filters({[k]:v}),null));
