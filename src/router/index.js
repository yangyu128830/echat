import Vue from 'vue'
import Router from 'vue-router'
import Index from '@/components/Index'
// import EasyScroll from 'easyscroll'
import VueContextMenu from 'vue-contextmenu'
import VueResource from 'vue-resource'
Vue.use(VueContextMenu)
// Vue.use(EasyScroll)


Vue.use(VueResource)

Vue.use(Router)

export default new Router({
  routes: [
    {
      path: '/',
      name: 'index',
      component: Index
    },
    {
      path: '/index',
      name: 'index',
      component: Index
    },
  ]
})
