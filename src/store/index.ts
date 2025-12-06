import { createStore } from 'vuex'
 
export default createStore({
  state: {
    frontUser: {},
  },
  getters: {
  },
  mutations: {
    setFrontLoginUser(state, newUsername) {
      state.frontUser = newUsername;
    },
  },
  actions: {
    
  },
  modules: {
  },
 
})