<template>
  <div :class="['ContactsView clearfix',{'defaultState':isDefault == false}]">
    <navBar></navBar>
    <div class="ContactsViewCont">
      <div class="infoDetail" v-if="isDefault && currentData[0]" :userAid="currentData[0].aid">
        <div class="userProfileSection">
          <div class="userProfileHeader">
            <div class="userAvatar">
              <img :src="currentData[0].avatar || defaultAvatar"/>
            </div>
            <div class="userBasicInfo">
              <div class="userNameRow">
                <span class="userName">{{ currentData[0].remark || currentData[0].nickname }}</span>
                <span class="userNickname" v-if="currentData[0].remark && currentData[0].remark !== currentData[0].nickname">({{ currentData[0].nickname }})</span>
              </div>
              <div class="userWechatId">
                <span class="label">微信号：</span>
                <span class="value">{{ currentData[0].wechatId || currentData[0].aid || '-' }}</span>
                <button class="copyBtn" @click="copyWechatId">复制</button>
              </div>
              <div class="userRegion" v-if="currentData[0].region">
                <span class="label">地区：</span>
                <span class="value">{{ currentData[0].region }}</span>
              </div>
            </div>
          </div>
          
          <div class="userSignature" v-if="currentData[0].signature">
            <span class="label">个性签名：</span>
            <span class="value">{{ currentData[0].signature }}</span>
          </div>
        </div>

        <div class="userSettingsSection">
          <div class="settingsTitle">资料与权限</div>
          
          <div class="settingItem">
            <div class="settingLabel">
              <span class="settingIcon remarkIcon"></span>
              <span class="settingText">设置备注和标签</span>
            </div>
            <div class="settingAction">
              <input 
                type="text" 
                class="remarkInput" 
                v-model="editRemark" 
                placeholder="输入备注名"
                @blur="saveRemark"
                @keyup.enter="saveRemark"
              />
              <span class="arrowIcon"></span>
            </div>
          </div>

          <div class="settingItem">
            <div class="settingLabel">
              <span class="settingIcon groupIcon"></span>
              <span class="settingText">好友分组</span>
            </div>
            <div class="settingAction">
              <select class="groupSelect" v-model="currentGroupId" @change="changeGroup">
                <option value="">请选择分组</option>
                <option v-for="group in groups" :key="group.id" :value="group.id" :disabled="group.id === 'all'">{{ group.name }}</option>
              </select>
            </div>
          </div>

          <div class="settingItem toggleItem">
            <div class="settingLabel">
              <span class="settingIcon starIcon"></span>
              <span class="settingText">设为星标朋友</span>
            </div>
            <div class="settingAction">
              <div class="toggleSwitch" :class="{ active: isStarFriend }" @click="toggleStarFriend"></div>
            </div>
          </div>

          <div class="settingItem toggleItem">
            <div class="settingLabel">
              <span class="settingIcon blacklistIcon"></span>
              <span class="settingText">加入黑名单</span>
            </div>
            <div class="settingAction">
              <div class="toggleSwitch" :class="{ active: isBlacklist }" @click="toggleBlacklist"></div>
            </div>
          </div>

          <div class="settingItem toggleItem">
            <div class="settingLabel">
              <span class="settingIcon muteIcon"></span>
              <span class="settingText">消息免打扰</span>
            </div>
            <div class="settingAction">
              <div class="toggleSwitch" :class="{ active: isMuted }" @click="toggleMute"></div>
            </div>
          </div>

          <div class="settingItem toggleItem" v-if="!isBlacklist">
            <div class="settingLabel">
              <span class="settingIcon momentsIcon"></span>
              <span class="settingText">不让他(她)看我的朋友圈</span>
            </div>
            <div class="settingAction">
              <div class="toggleSwitch" :class="{ active: hideMoments }" @click="toggleHideMoments"></div>
            </div>
          </div>

          <div class="settingItem toggleItem" v-if="!isBlacklist">
            <div class="settingLabel">
              <span class="settingIcon momentsIcon"></span>
              <span class="settingText">不看他(她)的朋友圈</span>
            </div>
            <div class="settingAction">
              <div class="toggleSwitch" :class="{ active: ignoreMoments }" @click="toggleIgnoreMoments"></div>
            </div>
          </div>
        </div>

        <div class="actionButtons">
          <div class="actionRow">
            <button class="actionBtn primary" @click="sendMessage">
              <span class="btnIcon messageIcon"></span>
              <span class="btnText">发消息</span>
            </button>
            <button class="actionBtn primary" @click="startVoiceCall" v-if="!isBlacklist">
              <span class="btnIcon voiceIcon"></span>
              <span class="btnText">语音通话</span>
            </button>
            <button class="actionBtn primary" @click="startVideoCall" v-if="!isBlacklist">
              <span class="btnIcon videoIcon"></span>
              <span class="btnText">视频通话</span>
            </button>
          </div>
          <div class="actionRow secondary">
            <button class="actionBtn secondary" @click="viewMoments" v-if="!isBlacklist && !ignoreMoments">
              <span class="btnIcon momentsIcon"></span>
              <span class="btnText">查看朋友圈</span>
            </button>
            <button class="actionBtn secondary" @click="transferMoney" v-if="!isBlacklist">
              <span class="btnIcon transferIcon"></span>
              <span class="btnText">转账</span>
            </button>
            <button class="actionBtn secondary danger" @click="confirmDeleteFriend">
              <span class="btnIcon deleteIcon"></span>
              <span class="btnText">删除好友</span>
            </button>
          </div>
        </div>

        <div class="inGame" v-if="LatelyGame && LatelyGame.length > 0">
          <h3>最近正在玩</h3>
          <ul>
            <li v-for="list in LatelyGame" :key="list.game_id" :gameid="list.game_id">
              <img :src="list.logo"/>
              <p>{{ list.name }}</p>
            </li>
          </ul>
        </div>
      </div>

      <div class="friendRequestSection" v-if="isDefault && type">
        <div class="requestHeader">
          <div class="userAvatar">
            <img :src="currentData[0].avatar || defaultAvatar"/>
          </div>
          <div class="requestInfo">
            <div class="userName">{{ currentData[0].nickname }}</div>
            <div class="requestMsg">申请添加你为好友</div>
            <div class="verifyMsg" v-if="currentData[0].verifyMsg">
              <span class="label">验证消息：</span>
              <span class="value">{{ currentData[0].verifyMsg }}</span>
            </div>
          </div>
        </div>
        <div class="requestActions">
          <button class="actionBtn accept" @click="button(type,currentData[0].aid)">通过</button>
          <button class="actionBtn refuse" @click="refuse(currentData[0].aid)">拒绝</button>
        </div>
      </div>
    </div>

    <div class="confirmDialog" v-show="showConfirmDialog">
      <div class="dialogContent">
        <div class="dialogTitle">{{ confirmDialogTitle }}</div>
        <div class="dialogMessage">{{ confirmDialogMessage }}</div>
        <div class="dialogActions">
          <button class="dialogBtn cancel" @click="closeConfirmDialog">取消</button>
          <button class="dialogBtn confirm" @click="confirmDialogAction">{{ confirmDialogConfirmText }}</button>
        </div>
      </div>
      <div class="dialogMask" @click="closeConfirmDialog"></div>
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
          this.hideMoments = val[0].hideMoments || false
          this.ignoreMoments = val[0].ignoreMoments || false
          this.currentGroupId = val[0].groupId || ''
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
      hideMoments: false,
      ignoreMoments: false,
      currentGroupId: '',
      groups: [
        { id: 'ungrouped', name: '未分组' },
        { id: 'family', name: '家人' },
        { id: 'friend', name: '朋友' },
        { id: 'colleague', name: '同事' }
      ],
      showConfirmDialog: false,
      confirmDialogTitle: '',
      confirmDialogMessage: '',
      confirmDialogConfirmText: '',
      pendingAction: null
    }
  },
  methods: {
    copyWechatId() {
      const wechatId = this.currentData[0].wechatId || this.currentData[0].aid
      if (wechatId) {
        const input = document.createElement('input')
        input.value = wechatId
        document.body.appendChild(input)
        input.select()
        document.execCommand('copy')
        document.body.removeChild(input)
        alert('微信号已复制')
      }
    },
    saveRemark() {
      if (this.currentData[0]) {
        this.currentData[0].remark = this.editRemark
        console.log('保存备注:', this.editRemark)
      }
    },
    changeGroup() {
      if (this.currentData[0]) {
        this.currentData[0].groupId = this.currentGroupId
        console.log('修改分组:', this.currentGroupId)
      }
    },
    toggleStarFriend() {
      this.isStarFriend = !this.isStarFriend
      if (this.currentData[0]) {
        this.currentData[0].isStarFriend = this.isStarFriend
      }
      console.log('设为星标朋友:', this.isStarFriend)
    },
    toggleBlacklist() {
      if (!this.isBlacklist) {
        this.showConfirmDialog = true
        this.confirmDialogTitle = '加入黑名单'
        this.confirmDialogMessage = '加入黑名单后，将不再收到对方的消息，且对方无法查看你的朋友圈。确定要加入黑名单吗？'
        this.confirmDialogConfirmText = '确定加入'
        this.pendingAction = 'blacklist'
      } else {
        this.isBlacklist = false
        if (this.currentData[0]) {
          this.currentData[0].isBlacklist = false
        }
        console.log('移除黑名单')
      }
    },
    toggleMute() {
      this.isMuted = !this.isMuted
      if (this.currentData[0]) {
        this.currentData[0].isMuted = this.isMuted
      }
      console.log('消息免打扰:', this.isMuted)
    },
    toggleHideMoments() {
      this.hideMoments = !this.hideMoments
      if (this.currentData[0]) {
        this.currentData[0].hideMoments = this.hideMoments
      }
      console.log('不让他看朋友圈:', this.hideMoments)
    },
    toggleIgnoreMoments() {
      this.ignoreMoments = !this.ignoreMoments
      if (this.currentData[0]) {
        this.currentData[0].ignoreMoments = this.ignoreMoments
      }
      console.log('不看他的朋友圈:', this.ignoreMoments)
    },
    sendMessage() {
      console.log('发消息')
      this.$store.commit('menustate',{type:true,flag:false,data:this.currentData,messageNum:this.$store.state.menu.messageNum,applyNum:this.$store.state.menu.applyNum})
    },
    startVoiceCall() {
      console.log('语音通话')
      alert('语音通话功能')
    },
    startVideoCall() {
      console.log('视频通话')
      alert('视频通话功能')
    },
    viewMoments() {
      console.log('查看朋友圈')
      alert('查看朋友圈功能')
    },
    transferMoney() {
      console.log('转账')
      alert('转账功能')
    },
    confirmDeleteFriend() {
      this.showConfirmDialog = true
      this.confirmDialogTitle = '删除好友'
      this.confirmDialogMessage = '删除好友后，将无法恢复聊天记录，且对方将从你的好友列表中移除。确定要删除吗？'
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
        console.log('已加入黑名单')
      } else if (this.pendingAction === 'delete') {
        console.log('删除好友')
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
    },
    postAjax:function(url,data){
      this.$fetch(url,data).then((response) => {
        this.currentData[0].is_online = response.result.is_online
        this.$store.commit('applystate',{type:'adopt',data:this.currentData})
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
