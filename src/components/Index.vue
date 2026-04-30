<template>
  <div class="Index clearfix"  id="Index">
    <div class="Menu" id="Menu">
      <div class="userImg" :peraid="data.info.aid">
        <img :src="data.info.avatar"/>
      </div>
      <ul class="menuList">
        <li :class="['message',{'current':$store.state.menu.cause === true && $store.state.menu.other === false && $store.state.menu.moments === false && $store.state.menu.favorites === false}]" @click="$store.commit('menustate',{type:true,flag:false,messageNum:$store.state.menu.messageNum,applyNum:$store.state.menu.applyNum})">
           <div class="icon"></div>
           <span class="messageNum" v-show="$store.state.menu.messageNum > 0">{{$store.state.menu.messageNum > 99 ? '99+' : $store.state.menu.messageNum}}</span>
        </li>
        <li :class="['friends',{'current':$store.state.menu.cause === false && $store.state.menu.other === false && $store.state.menu.moments === false && $store.state.menu.favorites === false}]" @click="$store.commit('menustate',{type:false,flag:false,messageNum:$store.state.menu.messageNum,applyNum:$store.state.menu.applyNum})">
           <div class="icon"></div>
           <span class="messageNum" v-show="$store.state.menu.applyNum > 0">{{$store.state.menu.applyNum > 99 ? '99+' : $store.state.menu.applyNum}}</span>
        </li>
        <li :class="['moments',{'current':$store.state.menu.moments === true}]" @click="$store.commit('menustate',{moments:true,messageNum:$store.state.menu.messageNum,applyNum:$store.state.menu.applyNum})">
           <div class="icon"></div>
        </li>
        <li :class="['favorites',{'current':$store.state.menu.favorites === true}]" @click="$store.commit('menustate',{favorites:true,messageNum:$store.state.menu.messageNum,applyNum:$store.state.menu.applyNum})">
           <div class="icon"></div>
        </li>
      </ul>
      <ul class="otherList">
         <li class="addFriends" @click="$store.commit('menustate',{type:false,flag:true,messageNum:$store.state.menu.messageNum,applyNum:$store.state.menu.applyNum})">
             <div class="icon"></div>
         </li>
      </ul>
    </div>
    <div class="Content" id="Content">
      <Chat v-show="$store.state.menu.cause === true && $store.state.menu.other === false && $store.state.menu.moments === false && $store.state.menu.favorites === false"></Chat>
      <Contacts v-show="$store.state.menu.cause === false && $store.state.menu.other === false && $store.state.menu.moments === false && $store.state.menu.favorites === false"></Contacts>
      <AddContacts v-show="$store.state.menu.other === true && $store.state.menu.cause === false"></AddContacts>
      <Favorites v-show="$store.state.menu.favorites === true"></Favorites>
      <Moments v-show="$store.state.menu.moments === true"></Moments>
    </div>
    <RulePop v-show="$store.state.rule.status === true"></RulePop>
    <UserInfoPop></UserInfoPop>
    <UserProfile></UserProfile>
    <ChatMorePop></ChatMorePop>
    <ContextMenu></ContextMenu>
  </div>
</template>
<script>
import RulePop from './RulePop.vue'
import Chat from './Chat.vue'
import Contacts from './Contacts.vue'
import AddContacts from './AddContacts.vue'
import UserInfoPop from './UserInfoPop.vue'
import UserProfile from './UserProfile.vue'
import ChatMorePop from './ChatMorePop.vue'
import Moments from './Moments.vue'
import Favorites from './Favorites.vue'
import ContextMenu from './ContextMenu.vue'
import store from '@/store/index.js'
export default {
  name: 'Index',
  components: {
    RulePop:RulePop,
    Chat: Chat,
    Contacts: Contacts,
    AddContacts: AddContacts,
    UserInfoPop: UserInfoPop,
    UserProfile: UserProfile,
    ChatMorePop: ChatMorePop,
    Moments: Moments,
    Favorites: Favorites,
    ContextMenu: ContextMenu
  },
  data () {
    return {
      iscurrent:this.$store.state.menu.cause,
      AddContacts:this.$store.state.menu.other,
      data:{
        info:[],
        peInfoUrl:'http://stoneapi.snail.com/v2/user/info'
      }
      
    }
  },
  methods: {
  },
  mounted(){
    var mockUserInfo = {
      code: 200,
      aid: 10001,
      nickname: '测试用户',
      avatar: require('@/images/default.png'),
      is_online: 1,
      playing_status: 0,
      playing_game_info: {
        name: ''
      }
    }
    this.data.info = mockUserInfo
    this.$store.commit('perinfo',{data: mockUserInfo})
  },
  created: function () {
    // $(window).resize(function(){
    //   // $('.Content').width($(window).width()-54)
    //   $('.Menu').height($(window).height()-2)
    //   $('.ChatList').height($(window).height()-72)
    //   $(".myFriendsList").height($(window).height()-252)
    //   $('.ContactsView').width($(window).width()-332).height($(window).height()-2)
    //   $('.ContactsViewWarp,.ContactsViewCont,.ChatViewContWarp').height($(window).height()-237)
    // })
    // $(function(){
    //   // $('.Content').width($(window).width()-54)
    //   $('.ChatList').height($(window).height()-72)
    //   $('.Menu').height($(window).height()-2)
    //   $(".myFriendsList").height($(window).height()-252)
    //   $('.ContactsView').width($(window).width()-332).height($(window).height()-2)
    //   $('.ContactsViewWarp,.ContactsViewCont,.ChatViewContWarp').height($(window).height()-237)
    // })
  }
}
</script>
<style scoped>
  @import '../sass/stylesheets/Index.css'
</style>
