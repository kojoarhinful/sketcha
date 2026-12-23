import { mount } from './main'

const host = document.getElementById('root')
if (host instanceof HTMLElement) {
  mount(host.attachShadow({ mode: 'open' }))
}
