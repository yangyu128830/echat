<template>
  <div class="Contacts" id="Contacts">
    <div class="ContactsBox"> 
      <div class="ChatSerch">
        <div class="searchWrapper">
          <input type="text" class="ChatSerchInput" placeholder="搜索备注、昵称、微信号..." v-model="searchKeyword" @input="handleSearch"/>
        </div>
        <div class="manageBtnWrapper">
          <button class="manageBtn" @click="toggleManageMode">{{ isManageMode ? '完成' : '管理' }}</button>
        </div>
      </div>
      
      <div class="groupManagePanel" v-show="isManageMode">
        <div class="groupHeader">
          <span class="groupTitle">好友分组</span>
          <div class="groupActions">
            <button class="actionBtn" @click="showCreateGroupDialog">新建分组</button>
          </div>
        </div>
        <div class="groupList">
          <div class="groupItem" v-for="(group, index) in groups" :key="group.id" :class="{ active: currentGroupId === group.id }">
            <div class="groupInfo" @click="selectGroup(group.id)">
              <span class="groupName">{{ group.name }}</span>
              <span class="groupCount">[{{ getGroupFriendsCount(group.id) }}]</span>
            </div>
            <div class="groupOperate" v-if="group.id !== 'all' && group.id !== 'ungrouped'">
              <button class="operateBtn" @click.stop="showEditGroupDialog(group)">重命名</button>
              <button class="operateBtn" @click.stop="confirmDeleteGroup(group)">删除</button>
            </div>
          </div>
        </div>
      </div>

      <div class="ChatList clearfix">
        <div class="addContacts" v-show="!isManageMode">
          <div class="title addContactsTitle titleB" :data-num="data[1].ApplyList.length">
            好友申请&nbsp;[{{data[1].ApplyList.length}}]
          </div>
          <div class="addContactsList overflow" v-if="data[1].ApplyList.length">
            <div class="ulwrapper">
              <ul>
                <li v-for="list in data[1].ApplyList" :key="list.aid" @click="mFadd(list.aid, list.id, true)" :useraid="list.aid" :userid="list.id">
                  <div class="userHd">
                    <div class="userHdImg"><img :src="list.avatar"/></div>
                  </div>
                  <div class="userInfo">
                    <div class="userInfoA">
                      <span class="name textHidden">{{list.nickname}}</span>
                    </div>
                    <div class="userInfoB">
                      <span class="oneMessage textHidden">申请加我为好友</span>
                    </div>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div class="myFriends">
          <div class="title myFriendsTitle titleB">
            我的好友&nbsp;[{{filteredFriendsList.length}}/{{data[0].friendsList.length}}]
            <span v-if="isManageMode" class="batchActions">
              <button class="actionBtn" @click="selectAllFriends">{{ isAllSelected ? '取消全选' : '全选' }}</button>
              <button class="actionBtn" @click="showMoveToGroupDialog" v-if="selectedFriends.length > 0">移动到分组</button>
            </span>
          </div>
          <div class="myFriendsList overflow">
            <div class="ulwrapper">
              <ul id="ulwrapper">
                <li v-for="(list,index) in filteredFriendsList" :key="list.aid" :useraid="list.aid" :class="['',{'offline':list.is_online == 0, 'selected': selectedFriends.includes(list.aid)}]" @contextmenu="showMenu(index)" :state="list.is_online" @click="handleFriendClick(list, index)" :userid="list.id">
                  <vue-context-menu :contextMenuData="contextMenuData" :transferIndex="transferIndex" @savedata="savedata(list.aid,list.id,false)" @newdata="newdata(list)"></vue-context-menu>
                  <div class="userCheckbox" v-show="isManageMode">
                    <input type="checkbox" :checked="selectedFriends.includes(list.aid)" @change="toggleSelectFriend(list.aid)"/>
                  </div>
                  <div class="userHd">
                    <div class="userHdImg"><img :src="list.avatar"/></div>
                    <span class="onlineState online_game" v-if="false"></span>
                  </div>
                  <div class="userInfo">
                    <div class="userInfoA">
                      <span class="name textHidden">{{ list.nickname }}</span>
                    </div>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
    <ContactsView :currentData.sync="currentData" :type.sync="type" :isDefault.sync="isDefault"></ContactsView>

    <div class="dialogMask" v-show="showDialog" @click="closeDialog">
      <div class="dialogBox" @click.stop>
        <div class="dialogHeader">
          <span class="dialogTitle">{{ dialogTitle }}</span>
          <span class="dialogClose" @click="closeDialog">×</span>
        </div>
        <div class="dialogContent">
          <div v-if="dialogType === 'createGroup' || dialogType === 'editGroup'">
            <div class="formItem">
              <label class="formLabel">分组名称：</label>
              <input type="text" class="formInput" v-model="groupForm.name" placeholder="请输入分组名称"/>
            </div>
          </div>
          <div v-if="dialogType === 'moveToGroup'">
            <div class="formItem">
              <label class="formLabel">选择分组：</label>
              <select class="formSelect" v-model="moveToGroupId">
                <option value="">请选择</option>
                <option v-for="group in groups" :key="group.id" :value="group.id" :disabled="group.id === 'all'">{{ group.name }}</option>
              </select>
            </div>
            <div class="formTip">已选择 {{ selectedFriends.length }} 位好友</div>
          </div>
          <div v-if="dialogType === 'deleteGroup'">
            <p class="confirmText">确定要删除分组 "{{ groupForm.name }}" 吗？</p>
            <p class="confirmTip">分组内的好友将移至"未分组"</p>
          </div>
        </div>
        <div class="dialogFooter">
          <button class="dialogBtn cancel" @click="closeDialog">取消</button>
          <button class="dialogBtn confirm" @click="confirmDialog">{{ dialogType === 'deleteGroup' ? '确定删除' : '确定' }}</button>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
/* global $ */
import ContactsView from './ContactsView.vue'
export default {
  name: 'Contacts',
  components: {
    ContactsView: ContactsView
  },
  data () {
    return {
      data:[
        {
          friendsList:[],
          friendsUrl:'http://stoneapi.snail.com/v2/user/friend/list',
          onlineNum:0
        },
        {
          ApplyList:[],
          ApplyUrl:'http://stoneapi.snail.com/v2/user/friend/apply-list',
          ApplyNum:0
        },
        {
          getfriendInfo:"http://stoneapi.snail.com/v2/user/friend/friend-info"
        }
      ],
      transferIndex: null,
      contextMenuData: {
        menuName: 'demo',
        axios: {
          x: null,
          y: null
        },
        menulists: [
          {
            fnHandler: 'savedata',
            btnName: '发送消息'
          },
          {
            fnHandler: 'newdata',
            btnName: '移除好友'
          }
        ]
      },
      currentData:[{
        "name":"default"
      }],
      type:false,
      isDefault: false,
      searchKeyword: '',
      isManageMode: false,
      currentGroupId: 'all',
      groups: [
        { id: 'all', name: '全部好友' },
        { id: 'ungrouped', name: '未分组' },
        { id: 'family', name: '家人' },
        { id: 'friend', name: '朋友' },
        { id: 'colleague', name: '同事' }
      ],
      selectedFriends: [],
      showDialog: false,
      dialogType: '',
      dialogTitle: '',
      groupForm: {
        id: '',
        name: ''
      },
      moveToGroupId: '',
      editingGroup: null
    }
  },
  computed: {
    filteredFriendsList() {
      let list = [...this.data[0].friendsList]
      
      if (this.currentGroupId === 'ungrouped') {
        list = list.filter(friend => !friend.groupId || friend.groupId === 'ungrouped')
      } else if (this.currentGroupId !== 'all') {
        list = list.filter(friend => friend.groupId === this.currentGroupId)
      }
      
      if (this.searchKeyword.trim()) {
        const keyword = this.searchKeyword.toLowerCase()
        list = list.filter(friend => {
          const remark = (friend.remark || '').toLowerCase()
          const nickname = (friend.nickname || '').toLowerCase()
          const wechatId = (friend.wechatId || '').toLowerCase()
          return remark.includes(keyword) || nickname.includes(keyword) || wechatId.includes(keyword)
        })
      }
      
      return list
    },
    isAllSelected() {
      return this.filteredFriendsList.length > 0 && 
             this.filteredFriendsList.every(f => this.selectedFriends.includes(f.aid))
    }
  },
  watch:{
    data:{
     handler:function(val,valold){
       var list = val[0].friendsList,onlineNum = 0,_this = this;
       for(var i in list){
          if(parseInt(list[i].is_online) !== 0){
            onlineNum += 1
          }
       }
       _this.data[0].onlineNum = onlineNum
       console.log(onlineNum,'zuixin')
     },  
      deep:true
    },
    "$store.state.contacts.applyList":function(){
      var publicData = $.extend(true, [], this.$store.state.contacts.applyList),
          applyList = $.extend(true, [], this.data[1].ApplyList),
          friendsList = $.extend(true, [], this.data[0].friendsList),
          type = this.$store.state.contacts.type,
          ApplyData = [],
          storeData = [];
      if(publicData[0]){
        if(type === 'refuse'){
          this.updateApplyList(publicData,applyList,ApplyData)
        }else if(type === 'adopt'){
          this.updateApplyList(publicData,applyList,ApplyData)
        }
        this.isDefault = false
      }
    },
    "$store.state.rule.type":function(){
      if(this.$store.state.rule.type === 'delete'){
        var publicData = $.extend(true, [], this.$store.state.rule.list),
            friendsList = $.extend(true, [], this.data[0].friendsList),
            storeData = [];
        if(publicData){
          this.delAfterFriendsList(publicData,friendsList,storeData)
          this.isDefault = false
        }
      }
    },
    "$store.state.realchat.friendonline":function(){
      var onlineData = $.extend(true, {}, this.$store.state.realchat.friendonline),
          friendsList = $.extend(true, [], this.data[0].friendsList),
          storeData = [],
          storeData2 = [];
      if(onlineData){
        for(var i in friendsList){
          if(parseInt(friendsList[i].aid) === parseInt(onlineData.aid)){
            friendsList[i].is_online = parseInt(1)
            storeData = friendsList[i]
          }else{
            storeData2.push(friendsList[i])
          }
        }
        storeData2.unshift(storeData)
        this.data[0].friendsList = $.extend(true, [], storeData2)
      }
    },
    "$store.state.realchat.friendoffline":function(){
      var offlineData = $.extend(true, [], this.$store.state.realchat.friendoffline),
          friendsList = $.extend(true, [], this.data[0].friendsList),
          storeData = [],
          storeData2 = [];
      if(offlineData){
        for(var i in friendsList){
          if(parseInt(friendsList[i].aid) === parseInt(offlineData.aid)){
            friendsList[i].is_online = parseInt(0)
            storeData = friendsList[i]
          }else{
            storeData2.push(friendsList[i])
          }
        }
        storeData2.push(storeData)
        this.data[0].friendsList = $.extend(true, [], storeData2)
      }
    },
    "$store.state.realchat.friendapply":function(){
      var applyData = $.extend(true, {}, this.$store.state.realchat.friendapply),
          applyList = $.extend(true, [], this.data[1].ApplyList),
          storeData = [],
          storeData2 = [];
      if(applyData){
        for(var i in applyList){
          storeData2.push(applyList[i])
        }
        storeData.push(applyData)
        storeData2.unshift(storeData[0])
        this.data[1].ApplyList = $.extend(true, [], storeData2)
        this.$store.commit('menustate',{messageNum:this.$store.state.menu.messageNum,applyNum:parseInt(this.$store.state.menu.applyNum) + parseInt(1)})
      }
    },
    "$store.state.realchat.friendadded":function(){
      var addedData = $.extend(true, {}, this.$store.state.realchat.friendadded),
          friendsList = $.extend(true, [], this.data[0].friendsList),
          storeData = [],
          storeData2 = [];
      if(addedData){
        for(var i in friendsList){
          storeData2.push(friendsList[i])
        }
        storeData.push(addedData)
        storeData2.push(storeData[0])
        this.data[0].friendsList = $.extend(true, [], storeData2)
        if(addedData.is_online === true){
          var obj = {
            type: "friend_online",
            aid: addedData.aid,
            nickname: addedData.nickname
          };
          obj = JSON.stringify(obj);
          this.$store.commit('realchat',{data:obj})
        }
      }
    },
    "$store.state.realchat.frienddeleted":function(){
      var deletedData = $.extend(true, [], this.$store.state.realchat.frienddeleted),
          friendsList = $.extend(true, [], this.data[0].friendsList),
          storeData = [],
          storeData2 = [];
      if(deletedData){
        for(var i in friendsList){
          if(parseInt(friendsList[i].aid) === parseInt(deletedData.aid)){
            if(friendsList[i].is_online !== parseInt(0)){
            }
          }else{
            storeData2.push(friendsList[i])
          }
        }
        this.data[0].friendsList = $.extend(true, [], storeData2)
      }
    },
  },
  methods:{
    handleSearch() {
      console.log('搜索:', this.searchKeyword)
    },
    toggleManageMode() {
      this.isManageMode = !this.isManageMode
      this.selectedFriends = []
    },
    selectGroup(groupId) {
      this.currentGroupId = groupId
    },
    getGroupFriendsCount(groupId) {
      if (groupId === 'all') {
        return this.data[0].friendsList.length
      }
      if (groupId === 'ungrouped') {
        return this.data[0].friendsList.filter(f => !f.groupId || f.groupId === 'ungrouped').length
      }
      return this.data[0].friendsList.filter(f => f.groupId === groupId).length
    },
    handleFriendClick(friend, index) {
      if (this.isManageMode) {
        this.toggleSelectFriend(friend.aid)
      } else {
        var dom = event.currentTarget,
            $ContactsCli = $('.Contacts .ChatList li');
        $ContactsCli.removeClass('current')
        $(dom).addClass('current')
        this.type = false
        this.isDefault = true
        var friendData = $.extend(true, {}, friend)
        friendData.id = friend.id
        friendData.message_count = 0
        friendData.last_message = ''
        friendData.last_send_at = ''
        friendData.current = 'current'
        this.currentData = [friendData]
      }
    },
    toggleSelectFriend(aid) {
      const index = this.selectedFriends.indexOf(aid)
      if (index > -1) {
        this.selectedFriends.splice(index, 1)
      } else {
        this.selectedFriends.push(aid)
      }
    },
    selectAllFriends() {
      if (this.isAllSelected) {
        this.selectedFriends = []
      } else {
        this.selectedFriends = this.filteredFriendsList.map(f => f.aid)
      }
    },
    showCreateGroupDialog() {
      this.dialogType = 'createGroup'
      this.dialogTitle = '新建分组'
      this.groupForm = { id: '', name: '' }
      this.showDialog = true
    },
    showEditGroupDialog(group) {
      this.editingGroup = group
      this.dialogType = 'editGroup'
      this.dialogTitle = '重命名分组'
      this.groupForm = { id: group.id, name: group.name }
      this.showDialog = true
    },
    confirmDeleteGroup(group) {
      this.editingGroup = group
      this.dialogType = 'deleteGroup'
      this.dialogTitle = '删除分组'
      this.groupForm = { id: group.id, name: group.name }
      this.showDialog = true
    },
    showMoveToGroupDialog() {
      this.dialogType = 'moveToGroup'
      this.dialogTitle = '移动到分组'
      this.moveToGroupId = ''
      this.showDialog = true
    },
    closeDialog() {
      this.showDialog = false
      this.dialogType = ''
      this.groupForm = { id: '', name: '' }
      this.editingGroup = null
    },
    confirmDialog() {
      if (this.dialogType === 'createGroup') {
        if (this.groupForm.name.trim()) {
          const newGroupId = 'group_' + Date.now()
          this.groups.push({
            id: newGroupId,
            name: this.groupForm.name.trim()
          })
          this.currentGroupId = newGroupId
        }
      } else if (this.dialogType === 'editGroup') {
        if (this.groupForm.name.trim() && this.editingGroup) {
          const group = this.groups.find(g => g.id === this.editingGroup.id)
          if (group) {
            group.name = this.groupForm.name.trim()
          }
        }
      } else if (this.dialogType === 'deleteGroup') {
        if (this.editingGroup) {
          this.data[0].friendsList.forEach(friend => {
            if (friend.groupId === this.editingGroup.id) {
              friend.groupId = 'ungrouped'
            }
          })
          const index = this.groups.findIndex(g => g.id === this.editingGroup.id)
          if (index > -1) {
            this.groups.splice(index, 1)
          }
          if (this.currentGroupId === this.editingGroup.id) {
            this.currentGroupId = 'all'
          }
        }
      } else if (this.dialogType === 'moveToGroup') {
        if (this.moveToGroupId) {
          this.data[0].friendsList.forEach(friend => {
            if (this.selectedFriends.includes(friend.aid)) {
              friend.groupId = this.moveToGroupId
            }
          })
          this.selectedFriends = []
        }
      }
      this.closeDialog()
    },
    isOnlineNum:function(){
      var isonline = 0,
          $list = $("#ulwrapper li"),
          _this = this;
      setTimeout(function(){
        $("#ulwrapper li").each(function(){  
          if(parseInt($(this).attr('state')) === 1){
            isonline +=1
          }  
        })  
        _this.data[0].onlineNum = isonline
       },200)
    },
    showMenu:function(index) {
      this.transferIndex = index
      event.preventDefault()
      var x = event.clientX
      var y = event.clientY
      this.contextMenuData.axios = {
        x, y
      }
    },
    savedata:function (aid,id,type) {
      this.$fetch(this.data[2].getfriendInfo,{friend_aid:aid}).then((response) => {
        if(response.code === 200){
          var newData = response.result;
              newData.id = id
              newData.message_count = 0
              newData.last_message = newData.last_send_at = ''
              newData.current = 'current'
          this.$store.commit('menustate',{type:true,flag:false,data:[newData],messageNum:this.$store.state.menu.messageNum,applyNum:this.$store.state.menu.applyNum})
        }
      })
    },
    newdata:function (data) {
      this.$store.commit('rulestate',{type:'del',status:true,data:data})
    },
    clickList:function(e){
      $('body').on('click','.ChatList .title',function(event){
         var liShow = 'titleB',
             slideDiv = '.overflow';
         if($(this).hasClass(liShow)){
            $(this).removeClass(liShow).siblings(slideDiv).hide()
         }else{
            $(this).addClass(liShow).siblings(slideDiv).show()
         }
      })
    },
    mFadd:function(aid,id,type){  
      var dom = event.currentTarget,
          $ContactsCli = $('.Contacts .ChatList li');
      $ContactsCli.removeClass('current')
      $(dom).addClass('current')
      this.type = type
      this.isDefault = true
      this.getUserInfo(aid,id)
    },
    getUserInfo:function(aid,id){
      this.$fetch(this.data[2].getfriendInfo,{friend_aid:aid}).then((response) => {
        if(response.code === 200){
          var newData = response.result;
              newData.id = id
              newData.message_count = 0
              newData.last_message = ''
              newData.last_send_at = ''
              newData.current = 'current'
          this.currentData = [newData]
        }
      })
    },
    updateApplyList:function(publicData,applyList,ApplyData){
      for(var i in applyList){
        if(parseInt(applyList[i].aid) !== parseInt(publicData[0].aid)){
          ApplyData.push(applyList[i])
        }
      }
      this.data[1].ApplyList = $.extend(true, [], ApplyData)
    },
    updateFriendsList:function(publicData,friendsList,storeData){
      for(var i in friendsList){
        if(friendsList[i].aid !== parseInt(publicData[0].aid)){
          storeData.push(friendsList[i])
        }
      }
      if(publicData[0].is_online !== 0){ 
        storeData.unshift(publicData[0])
      }else{
        storeData.push(publicData[0])
      }
      
      this.data[0].friendsList = $.extend(true, [], storeData)
    },
    delAfterFriendsList:function(publicData,friendsList,storeData){
      for(var i in friendsList){
        if(friendsList[i].aid !== publicData.aid){
          storeData.push(friendsList[i])
        }else{
          if(friendsList[i].is_online !== 0){
          }
        }
        this.data[0].friendsList = $.extend(true, [], storeData)
      }
    }
  },
  mounted(){
    var mockFriendsList = [
      {
        aid: 10002,
        id: 1,
        nickname: '张三',
        remark: '张经理',
        wechatId: 'zhangsan123',
        avatar: require('@/images/default.png'),
        is_online: 1,
        groupId: 'colleague',
        playing_status: 0,
        playing_game_info: {
          name: ''
        }
      },
      {
        aid: 10003,
        id: 2,
        nickname: '李四',
        remark: '',
        wechatId: 'lisi_wx',
        avatar: require('@/images/default2.jpg'),
        is_online: 0,
        groupId: 'friend',
        playing_status: 1,
        playing_game_info: {
          name: '王者荣耀'
        }
      },
      {
        aid: 10004,
        id: 3,
        nickname: '王五',
        remark: '王大哥',
        wechatId: 'wangge520',
        avatar: require('@/images/default.png'),
        is_online: 1,
        groupId: 'family',
        playing_status: 0,
        playing_game_info: {
          name: ''
        }
      },
      {
        aid: 10006,
        id: 4,
        nickname: '赵六',
        remark: '',
        wechatId: 'zhaoliu888',
        avatar: require('@/images/default2.jpg'),
        is_online: 1,
        groupId: 'ungrouped',
        playing_status: 0,
        playing_game_info: {
          name: ''
        }
      },
      {
        aid: 10007,
        id: 5,
        nickname: '钱七',
        remark: '钱总',
        wechatId: 'qianzong_boss',
        avatar: require('@/images/default.png'),
        is_online: 0,
        groupId: 'colleague',
        playing_status: 0,
        playing_game_info: {
          name: ''
        }
      },
      {
        aid: 10008,
        id: 6,
        nickname: '孙八',
        remark: '',
        wechatId: 'sunba_game',
        avatar: require('@/images/default2.jpg'),
        is_online: 1,
        groupId: 'friend',
        playing_status: 1,
        playing_game_info: {
          name: '和平精英'
        }
      }
    ]

    var onlineNum = 0
    for(var i in mockFriendsList){
      if(mockFriendsList[i].is_online !== 0){
        onlineNum += 1
      }
    }
    this.data[0].friendsList = mockFriendsList
    this.data[0].onlineNum = onlineNum

    var mockApplyList = [
      {
        aid: 10009,
        id: 101,
        nickname: '新用户A',
        avatar: require('@/images/default.png')
      },
      {
        aid: 10010,
        id: 102,
        nickname: '新用户B',
        avatar: require('@/images/default2.jpg')
      }
    ]

    this.data[1].ApplyList = mockApplyList
    this.data[1].ApplyNum = mockApplyList.length

    this.$store.commit('menustate',{messageNum: this.$store.state.menu.messageNum, applyNum: mockApplyList.length})
  },
  created: function () {
    this.clickList()
    this.$hybrid.savedata = this.savedata
  }
}
</script>
<style scoped>
  @import '../sass/stylesheets/Contacts.css'
</style>
