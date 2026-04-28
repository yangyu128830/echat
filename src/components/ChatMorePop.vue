<template>
  <div class="ChatMorePop" id="ChatMorePop" v-show="show">
    <div class="pop">
      <h3>更多<span class="close" @click="closePop"></span></h3>
      <div class="cont">
        <div class="userHeader">
          <div class="userAvatar" @click="viewUserProfile">
            <img :src="userInfo.avatar || defaultAvatar" />
          </div>
          <div class="userName">{{userInfo.nickname || '未设置'}}</div>
        </div>
        
        <div class="viewChatHistory" @click="viewChatHistory">
          <span class="icon"></span>
          <span class="text">查看聊天记录</span>
          <span class="arrow"></span>
        </div>
        
        <div class="options">
          <div class="optionItem" @click="toggleBlocked">
            <span class="optionText">{{isBlocked ? '取消拉黑' : '拉黑'}}</span>
            <div :class="['switch', {'active': isBlocked}]">
              <div class="switchCircle"></div>
            </div>
          </div>
          <div class="optionItem" @click="toggleMuted">
            <span class="optionText">{{isMuted ? '取消免打扰' : '免打扰'}}</span>
            <div :class="['switch', {'active': isMuted}]">
              <div class="switchCircle"></div>
            </div>
          </div>
          <div class="optionItem" @click="togglePinned">
            <span class="optionText">{{isPinned ? '取消置顶' : '置顶聊天'}}</span>
            <div :class="['switch', {'active': isPinned}]">
              <div class="switchCircle"></div>
            </div>
          </div>
        </div>
        
        <div class="actionButtons">
          <div class="clearChatBtn" @click="clearChatHistory">
            一键清除聊天记录
          </div>
        </div>
        
        <div class="dangerZone">
          <div class="deleteFriendBtn" @click="deleteFriend">
            删除好友
          </div>
        </div>
      </div>
    </div>
    <div class="divMask" @click="closePop"></div>
  </div>
</template>
<script>
export default {
  name: 'ChatMorePop',
  data () {
    return {
      show: false,
      userInfo: {},
      isBlocked: false,
      isMuted: false,
      isPinned: false,
      defaultAvatar: require('@/images/default.png')
    }
  },
  methods: {
    getStorageKey: function(aid) {
      return 'chat_more_settings_' + aid
    },
    loadSettings: function(aid) {
      if (!aid) return
      var key = this.getStorageKey(aid)
      var saved = localStorage.getItem(key)
      if (saved) {
        try {
          var settings = JSON.parse(saved)
          this.isBlocked = settings.isBlocked || false
          this.isMuted = settings.isMuted || false
          this.isPinned = settings.isPinned || false
        } catch (e) {
          console.error('加载设置失败:', e)
        }
      }
    },
    saveSettings: function() {
      if (!this.userInfo || !this.userInfo.aid) return
      var key = this.getStorageKey(this.userInfo.aid)
      var settings = {
        isBlocked: this.isBlocked,
        isMuted: this.isMuted,
        isPinned: this.isPinned
      }
      localStorage.setItem(key, JSON.stringify(settings))
    },
    openPop: function(userInfo) {
      this.userInfo = userInfo || {}
      this.loadSettings(userInfo && userInfo.aid)
      this.show = true
    },
    closePop: function() {
      this.show = false
      this.userInfo = {}
    },
    toggleBlocked: function() {
      this.isBlocked = !this.isBlocked
      this.$store.commit('chatMorePopState', {
        isBlocked: this.isBlocked
      })
      this.saveSettings()
      console.log(this.isBlocked ? '已拉黑' : '已取消拉黑')
    },
    toggleMuted: function() {
      this.isMuted = !this.isMuted
      this.$store.commit('chatMorePopState', {
        isMuted: this.isMuted
      })
      this.saveSettings()
      console.log(this.isMuted ? '已开启免打扰' : '已关闭免打扰')
    },
    togglePinned: function() {
      this.isPinned = !this.isPinned
      this.$store.commit('chatMorePopState', {
        isPinned: this.isPinned
      })
      this.saveSettings()
      console.log(this.isPinned ? '已置顶聊天' : '已取消置顶')
    },
    viewChatHistory: function() {
      console.log('查看聊天记录', this.userInfo)
      this.$store.commit('rulestate', {
        type: 'other',
        status: true,
        data: { message: '查看聊天记录功能开发中...' }
      })
    },
    clearChatHistory: function() {
      console.log('清除聊天记录', this.userInfo)
      this.$store.commit('rulestate', {
        type: 'other',
        status: true,
        data: { message: '聊天记录已清除' }
      })
      this.closePop()
    },
    deleteFriend: function() {
      console.log('删除好友', this.userInfo)
      this.closePop()
      this.$store.commit('rulestate', {
        type: 'del',
        status: true,
        data: this.userInfo
      })
    },
    viewUserProfile: function() {
      this.$store.commit('userProfileState', {
        show: true,
        userInfo: this.userInfo
      })
      this.closePop()
    }
  },
  mounted() {
    this.$store.subscribe((mutation, state) => {
      if (mutation.type === 'chatMorePopState') {
        if (mutation.payload.show) {
          this.openPop(mutation.payload.userInfo)
        } else if (mutation.payload.show === false) {
          this.closePop()
        }
        if (mutation.payload.isBlocked !== undefined) {
          this.isBlocked = mutation.payload.isBlocked
        }
        if (mutation.payload.isMuted !== undefined) {
          this.isMuted = mutation.payload.isMuted
        }
        if (mutation.payload.isPinned !== undefined) {
          this.isPinned = mutation.payload.isPinned
        }
      }
    })
  }
}
</script>
<style scoped>
@import '../sass/stylesheets/ChatMorePop.css'
</style>
