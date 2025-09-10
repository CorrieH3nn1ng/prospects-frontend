import { createApp } from 'vue'
import { Quasar, Notify, Dialog, Loading } from 'quasar'

// Import icon libraries
import '@quasar/extras/material-icons/material-icons.css'

// Import Quasar css
import 'quasar/src/css/index.sass'

// Import your CSS
import './css/app.scss'

// Assumes your root component is App.vue
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'

const myApp = createApp(App)

const pinia = createPinia()

myApp.use(Quasar, {
  plugins: {
    Notify,
    Dialog,
    Loading
  }
})

myApp.use(router)
myApp.use(pinia)

// Assumes you have a <div id="app"></div> in your index.html
myApp.mount('#app')