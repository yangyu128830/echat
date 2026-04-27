<template>
  <div class="UserProfile" id="UserProfile" v-show="show">
    <div class="profileContainer">
      <div class="profileHeader">
        <div class="backBtn" @click="closeProfile">
          <span>返回</span>
        </div>
        <div class="bgImage" :style="{'background-image': 'url(' + (userInfo.backgroundImage || defaultBgImage) + ')'}">
          <div class="bgOverlay"></div>
        </div>
        <div class="userInfoSection">
          <div class="userAvatar">
            <img :src="userInfo.avatar || defaultAvatar" />
          </div>
          <div class="userName">{{userInfo.nickname || '用户'}}</div>
          <div class="userId">ID: {{userInfo.aid || userInfo.id || '未设置'}}</div>
        </div>
      </div>
      <div class="profileContent">
        <div class="infoSection">
          <div class="infoItem">
            <span class="infoIcon phoneIcon"></span>
            <span class="infoLabel">联系电话</span>
            <span class="infoValue">{{userInfo.phone || '未设置'}}</span>
          </div>
          <div class="infoItem">
            <span class="infoIcon emailIcon"></span>
            <span class="infoLabel">邮箱</span>
            <span class="infoValue">{{userInfo.email || '未设置'}}</span>
          </div>
          <div class="infoItem">
            <span class="infoIcon statusIcon"></span>
            <span class="infoLabel">在线状态</span>
            <span class="infoValue" :class="{'online': userInfo.is_online === 1}">
              {{userInfo.is_online === 1 ? '在线' : '离线'}}
            </span>
          </div>
        </div>
        <div class="entranceSection">
          <div class="sectionTitle">社交入口</div>
          <div class="entranceList">
            <div class="entranceItem" @click="goToMoments">
              <div class="entranceIcon momentsIcon"></div>
              <div class="entranceInfo">
                <div class="entranceName">朋友圈</div>
                <div class="entranceDesc">查看TA的动态</div>
              </div>
              <div class="entranceArrow"></div>
            </div>
            <div class="entranceItem" @click="goToVideo">
              <div class="entranceIcon videoIcon"></div>
              <div class="entranceInfo">
                <div class="entranceName">视频号</div>
                <div class="entranceDesc">查看TA的视频</div>
              </div>
              <div class="entranceArrow"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="divMask" @click="closeProfile"></div>
  </div>
</template>
<script>
export default {
  name: 'UserProfile',
  data () {
    return {
      show: false,
      userInfo: {},
      defaultAvatar: require('@/images/default.png'),
      defaultBgImage: require('@/images/bg.png')
    }
  },
  methods: {
    openProfile: function(userInfo) {
      this.userInfo = userInfo || {}
      this.show = true
    },
    closeProfile: function() {
      this.show = false
      this.userInfo = {}
    },
    goToMoments: function() {
      console.log('跳转到朋友圈，用户ID:', this.userInfo.aid || this.userInfo.id)
    },
    goToVideo: function() {
      console.log('跳转到视频号，用户ID:', this.userInfo.aid || this.userInfo.id)
    }
  },
  mounted() {
    this.$store.subscribe((mutation, state) => {
      if (mutation.type === 'userProfileState') {
        if (mutation.payload.show) {
          this.openProfile(mutation.payload.userInfo)
        } else {
          this.closeProfile()
        }
      }
    })
  }
}
</script>
<style scoped>
@import '../sass/stylesheets/UserProfile.css'
</style>
