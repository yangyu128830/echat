export default {
    state: {
        userInfoPop: {
            show: false,
            userInfo: {}
        },
        userProfile: {
            show: false,
            userInfo: {}
        },
        chatMorePop: {
            show: false,
            userInfo: {},
            isBlocked: false,
            isMuted: false,
            isPinned: false
        },
        contextMenu: {
            show: false,
            position: { x: 0, y: 0 },
            messageInfo: null
        },
        quoteMessage: {
            message: null,
            chatData: null
        },
        forwardMessage: {
            message: null
        },
        deleteMessage: {
            message: null,
            index: -1,
            chatData: null
        }
    },
    mutations: {
        userInfoPopState(state, data) {
            state.userInfoPop.show = data.show
            state.userInfoPop.userInfo = data.userInfo || {}
        },
        userProfileState(state, data) {
            state.userProfile.show = data.show
            state.userProfile.userInfo = data.userInfo || {}
        },
        chatMorePopState(state, data) {
            if (data.show !== undefined) {
                state.chatMorePop.show = data.show
            }
            if (data.userInfo !== undefined) {
                state.chatMorePop.userInfo = data.userInfo || {}
            }
            if (data.isBlocked !== undefined) {
                state.chatMorePop.isBlocked = data.isBlocked
            }
            if (data.isMuted !== undefined) {
                state.chatMorePop.isMuted = data.isMuted
            }
            if (data.isPinned !== undefined) {
                state.chatMorePop.isPinned = data.isPinned
            }
        },
        contextMenuState(state, data) {
            if (data.show !== undefined) {
                state.contextMenu.show = data.show
            }
            if (data.position !== undefined) {
                state.contextMenu.position = data.position || { x: 0, y: 0 }
            }
            if (data.messageInfo !== undefined) {
                state.contextMenu.messageInfo = data.messageInfo
            }
        },
        quoteMessage(state, data) {
            state.quoteMessage.message = data.message || null
            state.quoteMessage.chatData = data.chatData || null
        },
        forwardMessage(state, data) {
            state.forwardMessage.message = data.message || null
        },
        deleteMessage(state, data) {
            state.deleteMessage.message = data.message || null
            state.deleteMessage.index = data.index !== undefined ? data.index : -1
            state.deleteMessage.chatData = data.chatData || null
        }
    }
}
