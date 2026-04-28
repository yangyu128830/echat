<template>
  <div class="UserInfoPop" id="UserInfoPop" v-show="show">
    <div class="pop">
      <h3>用户信息<span class="close" @click="closePop"></span></h3>
      <div class="cont">
        <div class="userInfoCont">
          <div class="userAvatar">
            <img :src="userInfo.avatar || defaultAvatar" />
          </div>
          <div class="userInfoDetail">
            <div class="infoItem">
              <span class="infoLabel">用户名：</span>
              <span class="infoValue">{{userInfo.nickname || '未设置'}}</span>
            </div>
            <div class="infoItem">
              <span class="infoLabel">联系电话：</span>
              <span class="infoValue">{{userInfo.phone || '未设置'}}</span>
            </div>
            <div class="infoItem">
              <span class="infoLabel">邮箱：</span>
              <span class="infoValue">{{userInfo.email || '未设置'}}</span>
            </div>
          </div>
        </div>
        <div class="box">
          <a href="javascript:;" class="isCurrent" @click="viewProfile">查看资料</a>
          <a href="javascript:;" class="default" @click="closePop">关闭</a>
        </div>
      </div>
    </div>
    <div class="divMask" @click="closePop"></div>
  </div>
</template>
<script>
export default {
  name: 'UserInfoPop',
  data () {
    return {
      show: false,
      userInfo: {},
      defaultAvatar: require('@/images/default.png')
    }
  },
  methods: {
    openPop: function(userInfo) {
      this.userInfo = userInfo || {}
      this.show = true
    },
    closePop: function() {
      this.show = false
      this.userInfo = {}
    },
    viewProfile: function() {
      this.$store.commit('userProfileState', {
        show: true,
        userInfo: this.userInfo
      })
      this.closePop()
    }
  },
  mounted() {
    this.$store.subscribe((mutation, state) => {
      if (mutation.type === 'userInfoPopState') {
        if (mutation.payload.show) {
          this.openPop(mutation.payload.userInfo)
        } else {
          this.closePop()
        }
      }
    })
  }
}
</script>
<style scoped>
@import '../sass/stylesheets/UserInfoPop.css'
</style>
