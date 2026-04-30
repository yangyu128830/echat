<template>
  <div class="ContextMenu" id="ContextMenu" v-show="show" :style="{left: menuPosition.x + 'px', top: menuPosition.y + 'px'}">
    <div class="menuList">
      <div class="menuItem" @click="copyMessage">
        <span class="icon copy"></span>
        <span class="text">复制</span>
      </div>
      <div class="menuItem" @click="quoteMessage">
        <span class="icon quote"></span>
        <span class="text">引用</span>
      </div>
      <div class="menuItem" @click="forwardMessage">
        <span class="icon forward"></span>
        <span class="text">转发</span>
      </div>
      <div class="menuItem" @click="favoriteMessage">
        <span class="icon favorite"></span>
        <span class="text">收藏</span>
      </div>
      <div class="menuItem delete" @click="deleteMessage">
        <span class="icon delete"></span>
        <span class="text">删除</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ContextMenu',
  data () {
    return {
      show: false,
      messageInfo: null,
      menuPosition: { x: 0, y: 0 }
    }
  },
  methods: {
    openMenu: function(position, messageInfo) {
      this.menuPosition = position
      this.messageInfo = messageInfo
      this.show = true
      console.log('ContextMenu opened:', messageInfo)
    },
    closeMenu: function() {
      this.show = false
      this.messageInfo = null
    },
    copyMessage: function() {
      if (!this.messageInfo || !this.messageInfo.text) return
      
      var text = this.messageInfo.text
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function() {
          console.log('复制成功')
        }).catch(function(err) {
          console.error('复制失败:', err)
        })
      } else {
        var textArea = document.createElement('textarea')
        textArea.value = text
        textArea.style.position = 'fixed'
        textArea.style.opacity = '0'
        document.body.appendChild(textArea)
        textArea.select()
        try {
          document.execCommand('copy')
          console.log('复制成功')
        } catch (err) {
          console.error('复制失败:', err)
        }
        document.body.removeChild(textArea)
      }
      
      this.$store.commit('rulestate', {
        type: 'other',
        status: true,
        data: { message: '已复制到剪贴板' }
      })
      
      this.closeMenu()
    },
    quoteMessage: function() {
      if (!this.messageInfo) return
      
      this.$store.commit('quoteMessage', {
        message: this.messageInfo,
        chatData: this.messageInfo.chatData
      })
      
      this.$store.commit('rulestate', {
        type: 'other',
        status: true,
        data: { message: '已引用消息，请输入回复内容' }
      })
      
      this.closeMenu()
    },
    forwardMessage: function() {
      if (!this.messageInfo) return
      
      this.$store.commit('forwardMessage', {
        message: this.messageInfo
      })
      
      this.$store.commit('menustate', {
        type: false,
        flag: false,
        messageNum: this.$store.state.menu.messageNum,
        applyNum: this.$store.state.menu.applyNum
      })
      
      this.$store.commit('rulestate', {
        type: 'other',
        status: true,
        data: { message: '请选择要转发的好友' }
      })
      
      this.closeMenu()
    },
    favoriteMessage: function() {
      if (!this.messageInfo) return
      
      var favorite = {
        id: Date.now(),
        text: this.messageInfo.text,
        avatar: this.messageInfo.avatar,
        time: this.messageInfo.time,
        is_type: this.messageInfo.is_type,
        favoriteTime: Date.now(),
        session_id: this.messageInfo.chatData ? this.messageInfo.chatData.session_id : '',
        nickname: this.messageInfo.chatData ? this.messageInfo.chatData.nickname : ''
      }
      
      this.$store.commit('addFavorite', favorite)
      
      this.$store.commit('rulestate', {
        type: 'other',
        status: true,
        data: { message: '已添加到收藏' }
      })
      
      this.closeMenu()
    },
    deleteMessage: function() {
      if (!this.messageInfo) return
      
      this.$store.commit('deleteMessage', {
        message: this.messageInfo,
        index: this.messageInfo.index,
        chatData: this.messageInfo.chatData
      })
      
      this.$store.commit('rulestate', {
        type: 'other',
        status: true,
        data: { message: '消息已删除' }
      })
      
      this.closeMenu()
    }
  },
  mounted() {
    var _this = this
    
    this.$store.subscribe(function(mutation, state) {
      console.log('Mutation received:', mutation.type)
      if (mutation.type === 'contextMenuState') {
        console.log('contextMenuState mutation:', mutation.payload)
        if (mutation.payload.show) {
          _this.openMenu(mutation.payload.position, mutation.payload.messageInfo)
        } else if (mutation.payload.show === false) {
          _this.closeMenu()
        }
      }
    })
    
    document.addEventListener('click', function(e) {
      if (_this.show) {
        var menuEl = document.getElementById('ContextMenu')
        if (menuEl && !menuEl.contains(e.target)) {
          _this.closeMenu()
        }
      }
    })
  }
}
</script>

<style scoped>
@import '../sass/stylesheets/ContextMenu.css';
</style>