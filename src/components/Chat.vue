<template>
  <div class="Chat clearfix" id="Chat">
    <div class="ChatBox"> 
      <div class="ChatSerch">
          <input type="text" class="ChatSerchInput" placeholder="搜索..."/>
      </div>
      <div class="ChatList clearfix">
        <div class="ulwrapper">
          <ul>
             <li v-for="(list,index) in data.offlinelist" :class="[list.current === 'current' ? 'current':'']" :index="index"  :current= "list.current" @click="adclick(list,index)" :useraid="list.aid" :sessionid="list.session_id" :id="list.aid">
                <div :class="[list.is_online == 0 ? 'offline':'']">
                    <div class="userHd">
                      <div class="userHdImg"><img :src="list.avatar"/></div>
                      <span class="onlineState online_game" v-if="list.playing_status != 0">
                        <em><i></i>正在玩{{list.playing_game_info.name}}</em>
                      </span>
                    </div>
                    <div class="userInfo">
                       <div class="userInfoA">
                          <span class="name textHidden">{{list.nickname}}</span>
                          <span class="userMessageNum textHidden" v-if="list.message_count > 0" :num="list.message_count">{{list.message_count > 99 ? '99+': list.message_count}}</span>
                       </div>
                       <div class="userInfoB">
                          <span class="oneMessage textHidden">{{list.last_message}}</span>
                          <span class="userInfoTime textHidden">{{list.last_send_at}}</span>
                       </div>
                    </div>
                </div>
             </li>
          </ul>
        </div>
      </div>
    </div>
    <ChatView :chatData.sync="chatData" :isDefault.sync="isDefault" :sendMsg.sync="sendMsg"></ChatView>
  </div>
</template>
<script>
import ChatView from './ChatView.vue'
export default {
  name: 'Chat',
  components: {
    ChatView: ChatView
  },
  data () {
    return {
      chatData:{"nickname":"default"},
      isDefault:false,
      sendMsg:true,
      data:{
        offlinelist:[],
        offlineUrl:'http://stoneapi.snail.com/v2/user/friend/offline-message-list',
        offineContNum:0,
      },
      isAid:'',// 判断当前聊天对象是否打开聊天对话框
      claerMessageUrl:'http://stoneapi.snail.com/v2/user/friend/set-message-read',
      getfriendInfo:"http://stoneapi.snail.com/v2/user/friend/friend-info",
      getTimeUrl:'https://stoneapi.snail.com/v2/env/time',
      oldDate:0
    }
  },
  watch:{
    "$store.state.menu.list":function(){
      var selectData = $.extend(true, [], this.$store.state.menu.list),
          chatList = $.extend(true, [], this.data.offlinelist);  
      if(selectData[0]){
        this.fromFriendsList(selectData,chatList)
        this.isAid = selectData[0].aid
      }
    },
    "$store.state.realchat.chatinfolist":function(){
      var chatText = $.extend(true, {}, this.$store.state.realchat.chatinfolist),
          chatList = $.extend(true, [], this.data.offlinelist),
          defaultMessage = {
            "text": chatText.content,
            "avatar": "",
            "time":"",
            "is_type": "isOther"
          },
          nowtime = this.time(chatText.timestamp,'qt');
      if((parseInt(nowtime) - parseInt(this.oldDate)) > parseInt(3)){
        defaultMessage.time = this.time(chatText.timestamp,'all')
        this.oldDate = this.time(chatText.timestamp,'qt')
      }

      if(chatText){
        this.formChatList(chatText,chatList,defaultMessage);
      }
    },
    "$store.state.realchat.friendonline":function(){ // 监听好友上线
      var onlineData = $.extend(true, [], this.$store.state.realchat.friendonline),
          chatList = $.extend(true, [], this.data.offlinelist);
      if(onlineData){
        for(var i in chatList){
          if(parseInt(this.data.offlinelist[i].aid) === parseInt(onlineData.aid)){
            this.data.offlinelist[i].is_online = parseInt(1)
          }
        }
      }
    },
    "$store.state.realchat.friendoffline":function(){ // 监听好友下线
      var offlineData = $.extend(true, [], this.$store.state.realchat.friendoffline),
          chatList = $.extend(true, [], this.data.offlinelist);
      if(offlineData){
        for(var i in chatList){
          if(parseInt(this.data.offlinelist[i].aid) === parseInt(offlineData.aid)){
            this.data.offlinelist[i].is_online = parseInt(0)
          }
        }
      }
    },
    "$store.state.realchat.chatview":function(){ // 监听实时发送消息
      var chatviewData = $.extend(true, [], this.$store.state.realchat.chatview),
          chatList = $.extend(true, [], this.data.offlinelist);
      if(chatviewData){
        this.fromFriendsList(chatviewData,chatList)
        this.isAid = chatviewData[0].aid
      }
    }
  },
  methods: {
    time:function(unixtimestamp,type){  
      var unixtimestamp = new Date(unixtimestamp*1000);  
      var year = 1900 + unixtimestamp.getYear();  
      var month = "0" + (unixtimestamp.getMonth() + 1);  
      var date = "0" + unixtimestamp.getDate();  
      var hour = "0" + unixtimestamp.getHours();  
      var minute = "0" + unixtimestamp.getMinutes();  
      var second = "0" + unixtimestamp.getSeconds();  
      if(type === 'all'){
        return year + "-" + month.substring(month.length-2, month.length)  + "-" + date.substring(date.length-2, date.length)  
            + " " + hour.substring(hour.length-2, hour.length) + ":"  
            + minute.substring(minute.length-2, minute.length) + ":"  
            + second.substring(second.length-2, second.length);  
      }else if(type == 'hm'){
        return hour.substring(hour.length-2, hour.length) + ":"  + minute.substring(minute.length-2, minute.length)  
      }else{
        return minute.substring(minute.length-2, minute.length)
      }
    },
    formChatList:function(chatText,chatList,defaultMessage){   // 从实时聊天过来
      var tempData = [],
          alist = [], // 列表不存在当前会话
          blist = []; // 列表存在当前会话
      if(chatList[0]){ // 如果聊天存在 
        for(var i in chatList){
          if(parseInt(chatList[i].aid) !== parseInt(chatText.aid)){
            alist.push(chatList[i])  //  好友列表中无
          }else{
            blist.push(chatList[i]) //好友列表中有
          }
        }
        if(blist[0]){ // 如果存在 则说明 存在当前聊天列表中   
          defaultMessage.avatar = blist[0].avatar
          tempData.push(defaultMessage)
          blist[0].messages = $.extend(true, [], tempData)
          // 只有当当前没有在和该好友聊天时，才增加未读计数
          if(parseInt(this.isAid) !== parseInt(chatText.aid)){
            blist[0].message_count = blist[0].message_count + 1
            this.$store.commit('menustate',{messageNum:parseInt(this.$store.state.menu.messageNum) + parseInt(1),applyNum:this.$store.state.menu.applyNum})
          }
          blist[0].last_message = chatText.content
          blist[0].last_send_at = this.time(chatText.timestamp,'hm')
          alist.unshift(blist[0]) // 将其提升到第一个
          this.saveFromChatRecord(blist[0],'chat_yes')
          this.data.offlinelist = $.extend(true, [], alist)
        }else{
          // 只有当当前没有在和该好友聊天时，才增加未读计数
          var shouldIncreaseUnread = parseInt(this.isAid) !== parseInt(chatText.aid)
          this.$fetch(this.getfriendInfo,{friend_aid:parseInt(chatText.aid)}).then((response) => {
          if(response.code === 200){
              var newData= response.result
              defaultMessage.avatar = newData.avatar
              newData.message_count = shouldIncreaseUnread ? 1 : 0
              newData.last_message = chatText.content
              newData.last_send_at = this.time(chatText.timestamp,'hm')
              newData.current = ''
              newData.messages = []
              newData.messages.push(defaultMessage)
              this.data.offlinelist.push(newData)
              this.saveFromChatRecord(newData,'chat_no')
              if(shouldIncreaseUnread){
                this.$store.commit('menustate',{messageNum:parseInt(this.$store.state.menu.messageNum) + parseInt(newData.message_count),applyNum:this.$store.state.menu.applyNum})
              }
            }
          })
        } 
      }else{ // 如果聊天列表不存在则说明该会话没有产生过，则需要新建一个  并且新建聊天存储区
        var _this = this
        // 只有当当前没有在和该好友聊天时，才增加未读计数
        var shouldIncreaseUnread = parseInt(this.isAid) !== parseInt(chatText.aid)
        this.$fetch(this.getfriendInfo,{friend_aid:parseInt(chatText.aid)}).then((response) => {
          if(response.code === 200){
            var newData = response.result
            defaultMessage.avatar = newData.avatar
            newData.message_count = shouldIncreaseUnread ? 1 : 0
            newData.last_message = chatText.content
            newData.last_send_at = this.time(chatText.timestamp,'hm')
            newData.messages = []
            newData.current = ''
            newData.messages.push(defaultMessage)
            _this.data.offlinelist.push(newData)
            _this.saveFromChatRecord(newData,'chat_no')
            if(shouldIncreaseUnread){
              this.$store.commit('menustate',{messageNum:parseInt(this.$store.state.menu.messageNum) + parseInt(newData.message_count),applyNum:this.$store.state.menu.applyNum})
            }
          }
        })
      }
    },
    saveFromChatRecord:function(data,type){
      var chatRecList = $.extend(true, [], this.$store.state.record.list), // 聊天记录保存列表
          DeTemp = {"session_id":data.session_id,messages:[]},
          tempData = [],
          tempData2;
      if(type === 'chat_no'){
          DeTemp.messages.push(data.messages[0])
          this.$store.commit('chatrecordstate',{data:DeTemp})
      }else if(type == "chat_yes"){
        if(data.messages[0]){
          for(var i in chatRecList){
            if(chatRecList[i].session_id === data.session_id){
              tempData = chatRecList[i].messages
            }
          }
          tempData2 = $.extend(true, [], data.messages)
          tempData.push(tempData2[0]) 
          // 只有当当前正在和该好友聊天时，才清除未读消息
          if(parseInt(this.isAid) === parseInt(data.aid)){
            // 同时清除未读消息
            this.chatData = data
            this.claerMessageNum(data.session_id,data.message_count,data.aid) 
            DeTemp.messages = this.chatData.messages = $.extend(true, [], tempData)
          }else{
            DeTemp.messages = $.extend(true, [], tempData)
          }
          this.$store.commit('chatrecordstate',{data:DeTemp})
        }else{
          for(var i in chatRecList){
            if(chatRecList[i].session_id === data.session_id){
              tempData = chatRecList[i].messages
            }
          }
          this.chatData.messages = $.extend(true, [], tempData)
        }
      }
    },
    saveFromFriendsRecord:function(data,type){
      var chatRecList = $.extend(true, [], this.$store.state.record.list), // 聊天记录保存列表
          DeTemp = {"session_id":data.session_id,messages:[]},
          tempData = [];
       if(type === "friends_no"){
         this.$store.commit('chatrecordstate',{data:DeTemp})
       }else if(type === "friends_yes"){
        if(data.messages[0]){
          for(var i in chatRecList){
            if(chatRecList[i].session_id === data.session_id){
              tempData = chatRecList[i].messages
            }
          }
          // tempData.push(data.messages)
          DeTemp.messages = this.chatData.messages = $.extend(true, [], tempData)
          this.$store.commit('chatrecordstate',{data:DeTemp})
        }else{
          for(var i in chatRecList){
            if(chatRecList[i].session_id === data.session_id){
              tempData = chatRecList[i].messages
            }
          }
          this.chatData.messages = $.extend(true, [], tempData)
        }
       }
    },
    fromFriendsList:function(selectData,chatList){
      var alist = [], // 列表不存在当前会话
          blist = []; // 列表存在当前会话
      if(selectData[0]){ // 如果有从好友列表过来的才执行操作
        for(var i in chatList){
          if(parseInt(chatList[i].aid) !== parseInt(selectData[0].aid)){
            chatList[i].current = ''
            alist.push(chatList[i])  //  好友列表中无
          }else{
            chatList[i].current = ''
            blist.push(chatList[i]) //好友列表中有
          }
        }
        if(blist[0]){ // 如果存在 则说明 存在当前聊天列表中   
          blist[0].current = 'current'
          if(selectData[0].last_message){
            blist[0].last_message = selectData[0].last_message
            blist[0].last_send_at = selectData[0].last_send_at
          }
          alist.unshift(blist[0]) // 将其提升到第一个 
          this.chatData = $.extend(true, [], blist[0]) // 并且 打开 对话窗口
          this.saveFromFriendsRecord(blist[0],'friends_yes');
          this.claerMessageNum(blist[0].session_id,blist[0].message_count,blist[0].aid) // 同时清除未读消息
        }else{
          selectData[0].messages = []
          selectData[0].current = 'current'
          alist.unshift(selectData[0]) // 不存在则将从好友列表传过来的赋值
          this.chatData = $.extend(true, [], alist[0]) // 同时打开对话窗口
          this.saveFromFriendsRecord(selectData[0],'friends_no');
        }
        this.data.offlinelist = $.extend(true, [], alist)
        $(".Chat .ulwrapper li").removeClass('current').eq(0).addClass('current');
      }
    },
    adclick:function(list,index){
      var dom = event.currentTarget,
          chatrecordata = this.$store.state.record.list,
          messages = null,
          DeTemp = {"session_id":list.session_id,messages:[]};
      $(".Chat .ulwrapper li").removeClass('current');
      $(dom).addClass('current');
      this.isAid = list.aid
      if(chatrecordata.length > 0){ 
        for(var i in chatrecordata){
          if(chatrecordata[i].session_id === list.session_id){
             messages = chatrecordata[i].messages
          }
        }
        if(messages){
          list.messages = $.extend(true, [], messages)
        }
      }else{
        if(list.messages){
          DeTemp.messages = list.messages
          this.$store.commit('chatrecordstate',{data:DeTemp})
        }
      }
      this.chatData = list
      this.isDefault = this.sendMsg = true
      this.claerMessageNum(list.session_id,list.message_count,list.aid)
    },
    claerMessageNum:function(session_id,message_count,aid){
      // 设置消息为已读
      if(message_count > 0){
        // 立即清除本地未读计数，不依赖服务器响应
        this.$store.commit('menustate',{messageNum:Math.max(0, parseInt(this.$store.state.menu.messageNum) - parseInt(message_count)),applyNum:this.$store.state.menu.applyNum})
        // 通过 session_id 查找对应的聊天列表项并清除未读计数
        for(var i in this.data.offlinelist){
          if(this.data.offlinelist[i].session_id === session_id){
            this.data.offlinelist[i].message_count = 0
            break
          }
        }
        // 异步发送请求到服务器，确保服务器端的状态也被更新
        this.$post(this.claerMessageUrl,{session_id:session_id}).then((response) => {
          if(response.code === 200){
            console.log('消息已标记为已读:', session_id)
          }
        }).catch((error) => {
          console.error('标记消息已读失败:', error)
        })
      }
    },
  },
  mounted(){
    var mockChatList = [
      {
        aid: 10002,
        nickname: '张三',
        avatar: require('@/images/default.png'),
        session_id: 'session_10001_10002',
        message_count: 3,
        last_message: '好的，明天见！',
        last_send_at: '14:30',
        is_online: 1,
        playing_status: 0,
        playing_game_info: {
          name: ''
        },
        current: 'current',
        messages: [
          {
            text: '你好，在吗？',
            avatar: require('@/images/default.png'),
            time: '2026-04-26 14:20:00',
            is_type: 'isOther'
          },
          {
            text: '在的，有什么事吗？',
            avatar: require('@/images/default.png'),
            time: '2026-04-26 14:22:00',
            is_type: 'isSelf'
          },
          {
            text: '明天一起吃饭吧？',
            avatar: require('@/images/default.png'),
            time: '2026-04-26 14:25:00',
            is_type: 'isOther'
          },
          {
            text: '好的，明天见！',
            avatar: require('@/images/default.png'),
            time: '2026-04-26 14:30:00',
            is_type: 'isOther'
          }
        ]
      },
      {
        aid: 10003,
        nickname: '李四',
        avatar: require('@/images/default2.jpg'),
        session_id: 'session_10001_10003',
        message_count: 1,
        last_message: '项目进展怎么样了？',
        last_send_at: '昨天',
        is_online: 0,
        playing_status: 1,
        playing_game_info: {
          name: '王者荣耀'
        },
        current: '',
        messages: [
          {
            text: '项目进展怎么样了？',
            avatar: require('@/images/default2.jpg'),
            time: '2026-04-25 10:00:00',
            is_type: 'isOther'
          }
        ]
      },
      {
        aid: 10004,
        nickname: '王五',
        avatar: require('@/images/default.png'),
        session_id: 'session_10001_10004',
        message_count: 0,
        last_message: '收到，谢谢！',
        last_send_at: '周一',
        is_online: 1,
        playing_status: 0,
        playing_game_info: {
          name: ''
        },
        current: '',
        messages: [
          {
            text: '文件已经发送到你邮箱了',
            avatar: require('@/images/default.png'),
            time: '2026-04-22 09:00:00',
            is_type: 'isSelf'
          },
          {
            text: '收到，谢谢！',
            avatar: require('@/images/default.png'),
            time: '2026-04-22 09:30:00',
            is_type: 'isOther'
          }
        ]
      },
      {
        aid: 10005,
        nickname: '测试群聊',
        avatar: require('@/images/default2.jpg'),
        session_id: 'session_group_10001',
        message_count: 5,
        last_message: '[图片]',
        last_send_at: '上周',
        is_online: 1,
        playing_status: 0,
        playing_game_info: {
          name: ''
        },
        current: '',
        messages: [
          {
            text: '大家好！',
            avatar: require('@/images/default2.jpg'),
            time: '2026-04-20 10:00:00',
            is_type: 'isOther'
          },
          {
            text: '你好！',
            avatar: require('@/images/default.png'),
            time: '2026-04-20 10:05:00',
            is_type: 'isSelf'
          },
          {
            text: '今天有什么安排吗？',
            avatar: require('@/images/default2.jpg'),
            time: '2026-04-20 10:10:00',
            is_type: 'isOther'
          },
          {
            text: '没什么特别的安排',
            avatar: require('@/images/default.png'),
            time: '2026-04-20 10:15:00',
            is_type: 'isSelf'
          },
          {
            text: '[图片]',
            avatar: require('@/images/default2.jpg'),
            time: '2026-04-20 10:20:00',
            is_type: 'isOther'
          }
        ]
      }
    ]

    this.data.offlinelist = mockChatList
    this.data.offineContNum = 9

    var DeTemp = {"session_id":"",messages:[]};
    for(var i in mockChatList){
      var list = mockChatList[i]
      DeTemp.session_id = list.session_id
      DeTemp.messages = list.messages
      this.$store.commit('chatrecordstate',{data:DeTemp})
    }

    this.$store.commit('menustate',{messageNum: 9, applyNum: 2})

    this.oldDate = this.time(Math.floor(Date.now() / 1000), 'qt')

    if(mockChatList[0]){
      this.chatData = $.extend(true, [], mockChatList[0])
      this.isDefault = true
      this.sendMsg = true
      this.isAid = mockChatList[0].aid
    }
  },
  created: function () {
    // $(window).resize(function(){
    //   $('.Chat').height($(window).height()-2)
    // })
    // $(function(){
    //   $('.Chat').height($(window).height()-2)
    // })
  }
}
</script>
<style scoped>
 @import '../sass/stylesheets/Chat.css'
</style>
