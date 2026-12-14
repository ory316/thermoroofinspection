const form = document.querySelector('#booking')
const options = {roof:'Roof inspection',solar:'Solar inspection',both:'Roof and solar inspection'}
const data = {Service:options[new URLSearchParams(location.search).get('service')] || ''}
let step = 0
function updateDetail(select){
  const name = select.name + ' details'
  const current = form.elements.namedItem(name)
  if(select.value !== 'Other'){
    current?.closest('label').remove()
    delete data[name]
    return
  }
  if(current) return
  const label = document.createElement('label')
  label.textContent = 'Describe the ' + select.name.toLowerCase()
  const input = document.createElement('input')
  input.required = true
  input.name = name
  input.maxLength = 180
  input.value = data[name] || ''
  label.append(input)
  select.closest('label').after(label)
}
function problem(field){
  const value = field.value.trim()
  if(field.tagName === 'SELECT') return value ? '' : 'Choose an option for ' + field.name.toLowerCase() + '.'
  if(field.name.endsWith(' details') && !/\p{L}/u.test(value)) return 'Describe the ' + field.name.split(' details')[0].toLowerCase() + ' in words.'
  if(field.name === 'ZIP code' && !/^(?!000)\d{5}$/.test(value)) return 'Enter a five-digit U.S. ZIP code, such as 60601.'
  if(field.name === 'Name' && !/^\p{L}[\p{L}\p{M} .’'-]*$/u.test(value)) return 'Enter your name using letters, spaces, periods, apostrophes or hyphens.'
  if(field.name === 'Email' && (field.validity.typeMismatch || !/^[^@\s.]+(?:\.[^@\s.]+)*@[^@\s]+\.[a-z]{2,}$/i.test(value))) return 'Enter a complete email address, such as alex@example.com.'
  if(field.name === 'Phone' && field.value && !/^(?:\+?1[ .-]?)?(?:\([2-9]\d{2}\)|[2-9]\d{2})[ .-]?[2-9]\d{2}[ .-]?\d{4}$/.test(value)) return 'Enter a U.S. phone number like (312) 555-0123 or leave it blank.'
  if(field.name === 'Notes' && field.value && !/[\p{L}\p{N}]/u.test(value)) return 'Enter a note in words or leave it blank.'
  return ''
}
form.noValidate = true
form.oninput = event => event.target.setCustomValidity('')
form.onchange = event => {
  if(event.target.tagName === 'SELECT') updateDetail(event.target)
}
function select(name, choices){
  return `<label>${name}<select name="${name}" required><option value="">Choose one</option>${choices.map(option=>'<option>'+option+'</option>').join('')}</select></label>`
}
function render(){
  const roof = data.Service !== options.solar
  const solar = data.Service !== options.roof
  const titles = ['Choose a service','About the property','Contact and timing','Review your request']
  const fields = [
    select('Service',Object.values(options)),
    select('Property type',['Single-family home','Multi-family building','Commercial','Other'])+
    '<label>ZIP code<input required name="ZIP code" inputmode="numeric" placeholder="Five digits"></label>'+
    (roof ? select('Roof material',['Asphalt shingles','Tile','Metal','Flat membrane','Other','Unsure'])+
    select('Roof age',['Under 10 years','10–20 years','Over 20 years','Unsure'])+
    select('Roof concern',['Storm damage','Leaks or moisture','Buying a property','Routine check','Other']) : '')+
    (solar ? select('Solar concern',['Reduced output','Visible damage','Routine check','Other']) : '')+
    '<label>Notes (optional)<textarea name="Notes" maxlength="500"></textarea></label>',
    '<label>Name<input required name="Name" pattern=".*\\S.*"></label><label>Email<input required type="email" name="Email"></label><label>Phone (optional)<input type="tel" name="Phone"></label>'+
    select('Preferred time',['Weekday morning','Weekday afternoon','Weekend','Flexible']),
    '<dl></dl>'
  ]
  form.innerHTML = `<b>Step ${step+1} of 4</b><h2 tabindex="-1">${titles[step]}</h2>${fields[step]}
    ${step?'<button type="button" class="outline">Back</button>':''}
    <button type="submit">${['Continue','Continue','Review','Request Inspection'][step]}</button>`
  for(const field of form.elements){
    if(field.name) field.value = data[field.name] || ''
  }
  form.querySelectorAll('select').forEach(updateDetail)
  if(step===3){
    for(const [name,value] of Object.entries(data)){
      if(!value) continue
      const term = document.createElement('dt')
      term.textContent = name
      const detail = document.createElement('dd')
      detail.textContent = value
      form.querySelector('dl').append(term,detail)
    }
  }
  if(step) form.querySelector('button').onclick = ()=>move(-1)
}
function move(direction){
  Object.assign(data,Object.fromEntries(new FormData(form)))
  if(data.Service===options.solar){
    for(const key of ['Roof age','Roof material','Roof concern']) delete data[key]
  }
  if(data.Service===options.roof) delete data['Solar concern']
  for(const key of Object.keys(data)){
    if(key.endsWith(' details') && data[key.slice(0,-8)] !== 'Other') delete data[key]
  }
  step += direction
  if(step===4){
    form.innerHTML='<h2 tabindex="-1">Demo complete</h2><p>Your request was simulated. No details were sent or appointment booked.</p><a class="btn" href="index.html">Return home</a>'
  } else render()
  form.querySelector('h2').focus()
  form.scrollIntoView({block:'start'})
}
form.onsubmit = event=>{
  event.preventDefault()
  for(const field of form.elements){
    if(!field.name) continue
    field.setCustomValidity(problem(field))
    if(!field.reportValidity()) return
    field.value = field.value.trim()
  }
  move(1)
}
render()
