export default {
    state: {
        userInfoPop: {
            show: false,
            userInfo: {}
        },
        userProfile: {
            show: false,
            userInfo: {}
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
        }
    }
}
