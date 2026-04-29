export default {
    state:{
        list:[],
        favorites:[]
    },
    mutations:{
        contextMenuState:function(state, data){
        },
        quoteMessage:function(state, data){
        },
        forwardMessage:function(state, data){
        },
        deleteMessage:function(state, data){
        },
        addFavorite:function(state, data){
            var savedFavorites = localStorage.getItem('echat_favorites')
            var favorites = []
            if (savedFavorites) {
                try {
                    favorites = JSON.parse(savedFavorites)
                } catch (e) {
                    console.error('解析收藏数据失败:', e)
                }
            }
            
            var exists = false
            for (var i = 0; i < favorites.length; i++) {
                if (favorites[i].id === data.id || 
                    (favorites[i].text === data.text && 
                     favorites[i].favoriteTime - data.favoriteTime < 1000)) {
                    exists = true
                    break
                }
            }
            
            if (!exists) {
                favorites.unshift(data)
                localStorage.setItem('echat_favorites', JSON.stringify(favorites))
                state.favorites = favorites
            }
        },
        removeFavorite:function(state, data){
            var savedFavorites = localStorage.getItem('echat_favorites')
            var favorites = []
            if (savedFavorites) {
                try {
                    favorites = JSON.parse(savedFavorites)
                } catch (e) {
                    console.error('解析收藏数据失败:', e)
                }
            }
            
            for (var i = favorites.length - 1; i >= 0; i--) {
                if (favorites[i].id === data.id) {
                    favorites.splice(i, 1)
                    break
                }
            }
            
            localStorage.setItem('echat_favorites', JSON.stringify(favorites))
            state.favorites = favorites
        },
        loadFavorites:function(state){
            var savedFavorites = localStorage.getItem('echat_favorites')
            var favorites = []
            if (savedFavorites) {
                try {
                    favorites = JSON.parse(savedFavorites)
                } catch (e) {
                    console.error('解析收藏数据失败:', e)
                }
            }
            state.favorites = favorites
        },
        clearAllFavorites:function(state){
            localStorage.removeItem('echat_favorites')
            state.favorites = []
        },
        menustateFavorites:function(state, data){
            if (data.favorites === true) {
                state.cause = false
                state.other = false
                state.moments = false
            }
        }
    }
}