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
        }
    }
}
