<template>
  <div :class="['ContactsView clearfix',{'defaultState':isDefault == false}]">
    <navBar></navBar>
    <div class="ContactsViewContent" v-if="isDefault && currentData[0]">
      <div class="ContactsViewHeader">
        <span class="title">好友资料</span>
      </div>
      <div class="ContactsViewBody">
        <div class="userCardSection">
          <div class="userCard">
            <div class="userAvatar">
              <img :src="currentData[0].avatar || defaultAvatar"/>
            </div>
            <div class="userInfo">
              <div class="userNameRow">
                <span class="userName">{{ currentData[0].nickname }}</span>
                <span class="wechatId" v-if="currentData[0].wechatId">微信号：{{ currentData[0].wechatId }}</span>
              </div>
              <div class="userStatus" v-if="currentData[0].is_online">
                <span class="onlineDot"></span>
                <span class="statusText">在线</span>
              </div>
            </div>
          </div>
        </div>

        <div class="quickActionsSection">
          <div class="quickActions">
            <button class="actionBtn" @click="sendMessage">
              <span class="actionIcon msgIcon"></span>
              <span class="actionText">发消息</span>
            </button>
            <button class="actionBtn" @click="startVoiceCall">
              <span class="actionIcon voiceIcon"></span>
              <span class="actionText">语音通话</span>
            </button>
            <button class="actionBtn" @click="startVideoCall">
              <span class="actionIcon videoIcon"></span>
              <span class="actionText">视频通话</span>
            </button>
          </div>
        </div>

        <div class="settingsSection">
          <div class="settingList">
            <div class="settingItem" @click="toggleRemarkInput">
              <span class="settingLabel">备注和标签</span>
              <span class="settingValue" v-if="currentData[0].remark">{{ currentData[0].remark }}</span>
              <span class="settingArrow"></span>
            </div>
            <div class="settingInputRow" v-show="showRemarkInput">
              <input 
                type="text" 
                class="settingInput" 
                v-model="editRemark" 
                placeholder="请输入备注名"
                @blur="saveRemark"
                @keyup.enter="saveRemark"
              />
            </div>

            <div class="settingItem">
              <span class="settingLabel">消息免打扰</span>
              <div class="settingToggle" :class="{ active: isMuted }" @click="toggleMute"></div>
            </div>

            <div class="settingItem">
              <span class="settingLabel">设为星标朋友</span>
              <div class="settingToggle" :class="{ active: isStarFriend }" @click="toggleStarFriend"></div>
            </div>

            <div class="settingItem">
              <span class="settingLabel">加入黑名单</span>
              <div class="settingToggle" :class="{ active: isBlacklist }" @click="toggleBlacklist"></div>
            </div>
          </div>
        </div>

        <div class="dangerSection">
          <button class="dangerBtn" @click="confirmDeleteFriend">删除好友</button>
        </div>

        <div class="gameSection" v-if="LatelyGame && LatelyGame.length > 0">
          <div class="sectionTitle">最近正在玩</div>
          <div class="gameList">
            <div class="gameItem" v-for="list in LatelyGame" :key="list.game_id">
              <img :src="list.logo"/>
              <span class="gameName">{{ list.name }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="friendRequestView" v-if="isDefault && type">
      <div class="ContactsViewHeader">
        <span class="title">好友申请</span>
      </div>
      <div class="ContactsViewBody">
        <div class="requestCard">
          <div class="userAvatar">
            <img :src="currentData[0].avatar || defaultAvatar"/>
          </div>
          <div class="requestInfo">
            <div class="userName">{{ currentData[0].nickname }}</div>
            <div class="requestMsg">申请添加你为好友</div>
            <div class="verifyMsg" v-if="currentData[0].verifyMsg">
              验证消息：{{ currentData[0].verifyMsg }}
            </div>
          </div>
        </div>
        <div class="requestActions">
          <button class="actionBtn primary" @click="button(type,currentData[0].aid)">通过</button>
          <button class="actionBtn default" @click="refuse(currentData[0].aid)">拒绝</button>
        </div>
      </div>
    </div>

    <div class="confirmDialog" v-show="showConfirmDialog">
      <div class="dialogBox">
        <div class="dialogTitle">{{ confirmDialogTitle }}</div>
        <div class="dialogMessage">{{ confirmDialogMessage }}</div>
        <div class="dialogActions">
          <button class="dialogBtn default" @click="closeConfirmDialog">取消</button>
          <button class="dialogBtn primary" @click="confirmDialogAction">{{ confirmDialogConfirmText }}</button>
        </div>
      </div>
      <div class="dialogOverlay" @click="closeConfirmDialog"></div>
    </div>
  </div>
</template>
<script>
/* global $ */
import navBar from './navBar.vue'
import { hybrid } from './../until/inside'  
export default {
  name: 'ContactsView',
  components:{
    navBar:navBar
  },
  props: ['currentData','type','isDefault'],
  watch:{
    currentData:{  
      handler:function(val,oldval){  
        if(val && val[0]){
          this.LatelyGame = val[0].played_game_info || []
          this.editRemark = val[0].remark || ''
          this.isStarFriend = val[0].isStarFriend || false
          this.isBlacklist = val[0].isBlacklist || false
          this.isMuted = val[0].isMuted || false
          this.showRemarkInput = false
        }
      },  
      deep:true
    },
  },
  data () {
    return {
      data:{
        agreeUrl:"http://stoneapi.snail.com/v2/user/friend/apply-agree",
        refuseUrl:"http://stoneapi.snail.com/v2/user/friend/apply-refuse",
        getfriendInfo:"http://stoneapi.snail.com/v2/user/friend/friend-info",
      },
      LatelyGame:[],
      userInfo_aid:'',
      cData:[],
      defaultAvatar: require('@/images/default.png'),
      editRemark: '',
      isStarFriend: false,
      isBlacklist: false,
      isMuted: false,
      showRemarkInput: false,
      showConfirmDialog: false,
      confirmDialogTitle: '',
      confirmDialogMessage: '',
      confirmDialogConfirmText: '',
      pendingAction: null
    }
  },
  methods: {
    toggleRemarkInput() {
      this.showRemarkInput = !this.showRemarkInput
    },
    saveRemark() {
      if (this.currentData[0]) {
        this.currentData[0].remark = this.editRemark
        this.showRemarkInput = false
      }
    },
    toggleStarFriend() {
      this.isStarFriend = !this.isStarFriend
      if (this.currentData[0]) {
        this.currentData[0].isStarFriend = this.isStarFriend
      }
    },
    toggleBlacklist() {
      if (!this.isBlacklist) {
        this.showConfirmDialog = true
        this.confirmDialogTitle = '加入黑名单'
        this.confirmDialogMessage = '加入黑名单后，将不再收到对方的消息。确定要加入黑名单吗？'
        this.confirmDialogConfirmText = '确定加入'
        this.pendingAction = 'blacklist'
      } else {
        this.isBlacklist = false
        if (this.currentData[0]) {
          this.currentData[0].isBlacklist = false
        }
      }
    },
    toggleMute() {
      this.isMuted = !this.isMuted
      if (this.currentData[0]) {
        this.currentData[0].isMuted = this.isMuted
      }
    },
    sendMessage() {
      this.$store.commit('menustate',{type:true,flag:false,data:this.currentData,messageNum:this.$store.state.menu.messageNum,applyNum:this.$store.state.menu.applyNum})
    },
    startVoiceCall() {
      alert('语音通话功能')
    },
    startVideoCall() {
      alert('视频通话功能')
    },
    confirmDeleteFriend() {
      this.showConfirmDialog = true
      this.confirmDialogTitle = '删除好友'
      this.confirmDialogMessage = '删除好友后，将无法恢复聊天记录。确定要删除吗？'
      this.confirmDialogConfirmText = '确定删除'
      this.pendingAction = 'delete'
    },
    closeConfirmDialog() {
      this.showConfirmDialog = false
      this.pendingAction = null
    },
    confirmDialogAction() {
      if (this.pendingAction === 'blacklist') {
        this.isBlacklist = true
        if (this.currentData[0]) {
          this.currentData[0].isBlacklist = true
        }
      } else if (this.pendingAction === 'delete') {
        if (this.currentData[0]) {
          this.$store.commit('rulestate',{type:'del',status:true,data:this.currentData[0]})
        }
      }
      this.closeConfirmDialog()
    },
    getUserInfo:function(aid,id){
      this.$fetch(this.data.getfriendInfo,{friend_aid:aid}).then((response) => {
        if(response.code === 200){
          var newData = response.result;
              newData.id = id
              newData.message_count = 0
              newData.last_message = ''
              newData.last_send_at = ''
              newData.current = 'current'
          this.cData = [newData]
        }
      })
    },
    button:function(type,userAid){
      if(type === false){
        this.$store.commit('menustate',{type:true,flag:false,data:this.currentData,messageNum:this.$store.state.menu.messageNum,applyNum:this.$store.state.menu.applyNum})
      }else{
        this.getUserInfo(userAid,'')
        this.$post(this.data.agreeUrl,{aid:userAid}).then((response) => {
          if(response.code === 200){
             this.$store.commit('applystate',{type:'adopt',data:this.cData})
             this.$store.commit('menustate',{messageNum:this.$store.state.menu.messageNum,applyNum:parseInt(this.$store.state.menu.applyNum) - parseInt(1)})
          }else if(response.code === 403){
          var data = {"message":response.message}
          this.$store.commit('rulestate',{type:'other',status:true,data:data})
          }
        })
      }
    },
    refuse:function(userAid){
      this.getUserInfo(userAid,'')
      this.$post(this.data.refuseUrl,{aid:userAid}).then((response) => {
        if(response.code === 200){
          this.$store.commit('applystate',{type:'refuse',data:this.cData})
          this.$store.commit('menustate',{messageNum:this.$store.state.menu.messageNum,applyNum:parseInt(this.$store.state.menu.applyNum) - parseInt(1)})
        }else if(response.code === 403){
          var data = {"message":response.message}
          this.$store.commit('rulestate',{type:'other',status:true,data:data})
        }
      })
    }
  },
  mounted(){
    
  },
  created: function () {
    this.$hybrid.refuse = this.refuse
    this.$hybrid.button = this.button
  }
}
</script>
<style scoped>
 @import '../sass/stylesheets/ContactsView.css'
</style>
