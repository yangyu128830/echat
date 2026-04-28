<template>
  <div class="Moments" id="Moments">
    <div class="MomentsHeader">
      <div class="bgImage"></div>
      <div class="userInfo">
        <div class="avatar">
          <img :src="currentUser.avatar"/>
        </div>
        <span class="nickname">{{currentUser.nickname}}</span>
      </div>
    </div>
    <div class="MomentsList">
      <div class="momentItem" v-for="(moment, index) in momentsList" :key="moment.id" :class="{'isSelf': moment.isSelf}">
        <div class="momentAvatar">
          <img :src="moment.avatar"/>
        </div>
        <div class="momentContent">
          <div class="momentUserInfo">
            <span class="nickname">{{moment.nickname}}</span>
            <span class="momentTime">{{moment.createTime}}</span>
          </div>
          <div class="momentText" v-if="moment.content">{{moment.content}}</div>
          <div class="momentImages" v-if="moment.images && moment.images.length > 0">
            <div class="imageItem" v-for="(img, imgIndex) in moment.images" :key="imgIndex">
              <img :src="img"/>
            </div>
          </div>
          <div class="momentActions">
            <span class="actionItem likeBtn" @click="toggleLike(moment)">
              <span class="actionIcon"></span>
              <span class="actionText">{{moment.isLiked ? '取消' : '点赞'}}</span>
            </span>
            <span class="actionItem commentBtn" @click="toggleCommentInput(moment)">
              <span class="actionIcon"></span>
              <span class="actionText">评论</span>
            </span>
          </div>
          <div class="momentLikes" v-if="moment.likes && moment.likes.length > 0">
            <span class="likeIcon"></span>
            <span class="likeUsers">{{moment.likes.join('、')}}</span>
          </div>
          <div class="momentComments" v-if="moment.comments && moment.comments.length > 0">
            <div class="commentItem" v-for="(comment, cIndex) in moment.comments" :key="cIndex">
              <span class="commentUser">{{comment.nickname}}：</span>
              <span class="commentText">{{comment.content}}</span>
            </div>
          </div>
          <div class="commentInputWrap" v-if="moment.showCommentInput">
            <input type="text" class="commentInput" v-model="moment.newComment" placeholder="写评论..." @keyup.enter="submitComment(moment)" @blur="hideCommentInput(moment)" ref="commentInput"/>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  name: 'Moments',
  data () {
    return {
      currentUser: {
        aid: 10001,
        nickname: '测试用户',
        avatar: require('@/images/default.png')
      },
      momentsList: [
        {
          id: 1,
          aid: 10001,
          nickname: '测试用户',
          avatar: require('@/images/default.png'),
          isSelf: true,
          content: '今天天气真好，适合出去走走！',
          images: [
            require('@/images/bg.png')
          ],
          createTime: '2小时前',
          isLiked: false,
          likes: ['张三', '李四'],
          comments: [
            {
              nickname: '张三',
              content: '确实不错！'
            },
            {
              nickname: '李四',
              content: '在哪里拍的？'
            }
          ],
          showCommentInput: false,
          newComment: ''
        },
        {
          id: 2,
          aid: 10002,
          nickname: '张三',
          avatar: require('@/images/default.png'),
          isSelf: false,
          content: '新学了一道菜，味道还不错~',
          images: [
            require('@/images/img.png'),
            require('@/images/bg.png'),
            require('@/images/default.png')
          ],
          createTime: '5小时前',
          isLiked: true,
          likes: ['测试用户', '王五'],
          comments: [
            {
              nickname: '王五',
              content: '看起来很好吃！'
            }
          ],
          showCommentInput: false,
          newComment: ''
        },
        {
          id: 3,
          aid: 10003,
          nickname: '李四',
          avatar: require('@/images/default2.jpg'),
          isSelf: false,
          content: '周末去爬山了，风景很美，大家有空也可以去看看。',
          images: [],
          createTime: '昨天',
          isLiked: false,
          likes: [],
          comments: [],
          showCommentInput: false,
          newComment: ''
        },
        {
          id: 4,
          aid: 10001,
          nickname: '测试用户',
          avatar: require('@/images/default.png'),
          isSelf: true,
          content: '分享一个有趣的事情，今天在路上遇到一只很可爱的小猫。',
          images: [
            require('@/images/default2.jpg'),
            require('@/images/img.png')
          ],
          createTime: '3天前',
          isLiked: true,
          likes: ['测试用户', '张三', '李四', '王五'],
          comments: [
            {
              nickname: '张三',
              content: '好可爱！'
            },
            {
              nickname: '李四',
              content: '在哪里遇到的？'
            },
            {
              nickname: '王五',
              content: '想撸猫~'
            }
          ],
          showCommentInput: false,
          newComment: ''
        },
        {
          id: 5,
          aid: 10004,
          nickname: '王五',
          avatar: require('@/images/default.png'),
          isSelf: false,
          content: '',
          images: [
            require('@/images/bg.png')
          ],
          createTime: '上周',
          isLiked: false,
          likes: ['张三'],
          comments: [],
          showCommentInput: false,
          newComment: ''
        }
      ]
    }
  },
  methods: {
    toggleLike: function(moment) {
      if (moment.isLiked) {
        var index = moment.likes.indexOf(this.currentUser.nickname)
        if (index > -1) {
          moment.likes.splice(index, 1)
        }
        moment.isLiked = false
      } else {
        moment.likes.unshift(this.currentUser.nickname)
        moment.isLiked = true
      }
    },
    toggleCommentInput: function(moment) {
      for (var i = 0; i < this.momentsList.length; i++) {
        if (this.momentsList[i].id !== moment.id) {
          this.momentsList[i].showCommentInput = false
        }
      }
      moment.showCommentInput = !moment.showCommentInput
      if (moment.showCommentInput) {
        var _this = this
        setTimeout(function() {
          var inputs = document.querySelectorAll('.commentInput')
          if (inputs.length > 0) {
            inputs[inputs.length - 1].focus()
          }
        }, 50)
      }
    },
    hideCommentInput: function(moment) {
      var _this = this
      setTimeout(function() {
        moment.showCommentInput = false
        moment.newComment = ''
      }, 200)
    },
    submitComment: function(moment) {
      if (moment.newComment && moment.newComment.trim() !== '') {
        if (!moment.comments) {
          moment.comments = []
        }
        moment.comments.push({
          nickname: this.currentUser.nickname,
          content: moment.newComment.trim()
        })
        moment.newComment = ''
        moment.showCommentInput = false
      }
    }
  },
  mounted() {
  }
}
</script>
<style scoped>
  @import '../sass/stylesheets/Moments.css'
</style>
