import { create } from 'zustand';

const useFriendshipStore = create((set) => ({
  friends: [],
  pendingRequests: [],
  
  setFriends: (friends) => set({ friends }),
  setPendingRequests: (pendingRequests) => set({ pendingRequests }),
  
  addFriend: (friend) => set((state) => ({
    friends: [...state.friends, friend]
  })),

  addPendingRequest: (request) => set((state) => ({
    pendingRequests: [...state.pendingRequests, request]
  })),

  removePendingRequest: (requestId) => set((state) => ({
    pendingRequests: state.pendingRequests.filter(req => req.id !== requestId)
  })),

  removeFriend: (friendId) => set((state) => ({
    friends: state.friends.filter(f => f.id !== friendId)
  }))
}));

export default useFriendshipStore;
