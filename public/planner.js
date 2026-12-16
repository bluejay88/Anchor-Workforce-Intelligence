const form=document.querySelector('#planner');
function plan(){
 const [people,hours,demand]=['people','hours','demand'].map(k=>form.elements[k].valueAsNumber);
 const available=people*hours, gap=demand-available;
 const valid=form.checkValidity();
 document.querySelector('#result').textContent=valid?Math.abs(gap).toLocaleString('en-US')+' h '+(gap>0?'short':gap<0?'free':'gap'):'Check inputs';
 document.querySelector('#summary').textContent=valid?available.toLocaleString('en-US')+' hours available · '+(gap>0?'Add '+Math.ceil(gap/hours)+' equivalent staff or shift work.':gap<0?'Reserve time for training or unexpected work.':'Demand matches capacity. Plan backup coverage.'):'Use whole numbers within the indicated limits.';
 document.querySelector('meter').value=valid?Math.min(1,available/demand):0;
}
form.oninput=plan;
form.onsubmit=e=>{e.preventDefault();document.querySelector('#contact').scrollIntoView()};
plan();