<template>
  <div class="Favorites" id="Favorites">
    <div class="FavoritesBox"> 
      <div class="ChatSerch">
          <input type="text" class="ChatSerchInput" placeholder="搜索收藏内容..." v-model="searchKeyword" @input="searchFavorites"/>
      </div>
      <div class="FavoritesHeader">
        <span class="favoritesCount">共 {{filteredFavorites.length}} 条收藏</span>
        <span class="favoritesSize">大小: {{calculateSize}}</span>
      </div>
      <div class="ChatList clearfix">
        <div class="myFavorites">
           <div class="title myFavoritesTitle titleB">
             收藏列表
           </div>
           <div class="myFavoritesList overflow">
              <div class="ulwrapper">
                <ul>
                   <li v-for="(list,index) in filteredFavorites" :key="list.id" @click="viewFavorite(list)">
                      <div class="favoriteHd">
                        <div class="favoriteHdImg"><img :src="list.avatar || defaultAvatar"/></div>
                      </div>
                      <div class="favoriteInfo">
                         <div class="favoriteInfoA">
                            <span class="name textHidden">{{list.nickname || (list.is_type === 'isSelf' ? '我' : '好友')}}</span>
                            <span class="favoriteTime">{{formatTime(list.favoriteTime)}}</span>
                         </div>
                         <div class="favoriteInfoB">
                            <span class="favoriteText textHidden">{{list.text}}</span>
                         </div>
                      </div>
                      <div class="favoriteActions">
                        <span class="actionBtn copy" @click.stop="copyFavorite(list)" title="复制"></span>
                        <span class="actionBtn forward" @click.stop="forwardFavorite(list)" title="转发"></span>
                        <span class="actionBtn delete" @click.stop="removeFavorite(list)" title="取消收藏"></span>
                      </div>
                   </li>
                </ul>
                <div class="noFavorites" v-if="filteredFavorites.length === 0">
                  <p v-if="searchKeyword">没有找到相关收藏</p>
                  <p v-else>暂无收藏内容</p>
                </div>
              </div>
           </div>
        </div>
      </div>
    </div>
    <div class="FavoritesView" v-show="selectedFavorite">
      <div class="FavoritesViewHeader">
        <span class="backBtn" @click="closeDetail">← 返回</span>
        <span class="viewTitle">收藏详情</span>
      </div>
      <div class="FavoritesViewContent">
        <div class="favoriteDetail">
          <div class="detailAvatar">
            <img :src="selectedFavorite.avatar || defaultAvatar"/>
          </div>
          <div class="detailInfo">
            <div class="detailName">{{selectedFavorite.nickname || (selectedFavorite.is_type === 'isSelf' ? '我' : '好友')}}</div>
            <div class="detailTime">收藏时间: {{formatTime(selectedFavorite.favoriteTime)}}</div>
            <div class="detailTime" v-if="selectedFavorite.time">原消息时间: {{selectedFavorite.time}}</div>
          </div>
        </div>
        <div class="detailText">
          <div class="textLabel">内容:</div>
          <div class="textContent">{{selectedFavorite.text}}</div>
        </div>
        <div class="detailActions">
          <div class="actionBtn copyBtn" @click="copyFavorite(selectedFavorite)">
            <span class="icon"></span>
            <span class="text">复制</span>
          </div>
          <div class="actionBtn forwardBtn" @click="forwardFavorite(selectedFavorite)">
            <span class="icon"></span>
            <span class="text">转发</span>
          </div>
          <div class="actionBtn deleteBtn" @click="removeFavorite(selectedFavorite)">
            <span class="icon"></span>
            <span class="text">取消收藏</span>
          </div>
        </div>
      </div>
    </div>
    <div class="FavoritesEmpty" v-show="!selectedFavorite && favorites.length === 0 && searchKeyword === ''">
      <div class="emptyIcon"></div>
      <div class="emptyText">暂无收藏内容</div>
      <div class="emptyTip">在聊天中右键消息可以添加收藏</div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Favorites',
  data () {
    return {
      favorites: [],
      filteredFavorites: [],
      searchKeyword: '',
      selectedFavorite: null,
      defaultAvatar: require('@/images/default.png')
    }
  },
  computed: {
    calculateSize: function() {
      var totalChars = 0
      for (var i = 0; i < this.favorites.length; i++) {
        if (this.favorites[i].text) {
          totalChars += this.favorites[i].text.length
        }
      }
      if (totalChars < 1024) {
        return totalChars + ' 字符'
      } else if (totalChars < 1024 * 1024) {
        return (totalChars / 1024).toFixed(2) + ' KB'
      } else {
        return (totalChars / (1024 * 1024)).toFixed(2) + ' MB'
      }
    }
  },
  watch:{
    "$store.state.favorites.favorites":function(){
      this.favorites = this.$store.state.favorites.favorites || []
      this.filteredFavorites = this.favorites.slice()
    }
  },
  methods: {
    loadFavorites: function() {
      this.$store.commit('loadFavorites')
      this.favorites = this.$store.state.favorites.favorites || []
      this.filteredFavorites = this.favorites.slice()
    },
    searchFavorites: function() {
      var keyword = this.searchKeyword.trim().toLowerCase()
      if (!keyword) {
        this.filteredFavorites = this.favorites.slice()
        return
      }
      
      var result = []
      for (var i = 0; i < this.favorites.length; i++) {
        var item = this.favorites[i]
        if (item.text && item.text.toLowerCase().indexOf(keyword) !== -1) {
          result.push(item)
        } else if (item.nickname && item.nickname.toLowerCase().indexOf(keyword) !== -1) {
          result.push(item)
        }
      }
      this.filteredFavorites = result
    },
    formatTime: function(timestamp) {
      if (!timestamp) return ''
      
      var date = new Date(timestamp)
      var year = date.getFullYear()
      var month = ('0' + (date.getMonth() + 1)).slice(-2)
      var day = ('0' + date.getDate()).slice(-2)
      var hour = ('0' + date.getHours()).slice(-2)
      var minute = ('0' + date.getMinutes()).slice(-2)
      
      var now = new Date()
      var today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      var yesterday = new Date(today)
      yesterday.setDate(yesterday.getDate() - 1)
      
      var itemDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())
      
      if (itemDate.getTime() === today.getTime()) {
        return hour + ':' + minute
      } else if (itemDate.getTime() === yesterday.getTime()) {
        return '昨天 ' + hour + ':' + minute
      } else if (year === now.getFullYear()) {
        return month + '-' + day + ' ' + hour + ':' + minute
      } else {
        return year + '-' + month + '-' + day + ' ' + hour + ':' + minute
      }
    },
    viewFavorite: function(item) {
      this.selectedFavorite = item
    },
    closeDetail: function() {
      this.selectedFavorite = null
    },
    copyFavorite: function(item) {
      if (!item || !item.text) return
      
      var text = item.text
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
    },
    forwardFavorite: function(item) {
      if (!item) return
      
      this.$store.commit('forwardMessage', {
        message: item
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
    },
    removeFavorite: function(item) {
      if (!item) return
      
      this.$store.commit('removeFavorite', item)
      
      if (this.selectedFavorite && this.selectedFavorite.id === item.id) {
        this.selectedFavorite = null
      }
      
      this.$store.commit('rulestate', {
        type: 'other',
        status: true,
        data: { message: '已取消收藏' }
      })
    }
  },
  mounted(){
    this.loadFavorites()
  }
}
</script>

<style scoped>
@import '../sass/stylesheets/Favorites.css';
</style>