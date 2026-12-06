import { defineStore } from 'pinia';

export const useUserStore = defineStore('user', {
    state: () => ({
        user: {
            name: localStorage.getItem('username') || '',  // ✅ 这里初始化
            age: Number(localStorage.getItem('age')) || 0,
            avatarUrl: '',
            isAdvanced: false
        }
    }),
    actions: {
        setAdvanced(value) { this.user.isAdvanced = value === true; },
        setAvatar(url) { this.user.avatarUrl = url || ''; },
        setUser(name, age) {
            if (this.user.name !== name || !name) this.user.isAdvanced = false;
            if (this.user.name !== name || !name) this.user.avatarUrl = '';
            this.user.name = name;
            this.user.age = age;
            localStorage.setItem('username', name);
            localStorage.setItem('age', String(age));
        },
        getUsername() {
            return this.user.name;
        },
        setUsername(name) {
            if (this.user.name !== name || !name) this.user.isAdvanced = false;
            if (this.user.name !== name || !name) this.user.avatarUrl = '';
            this.user.name = name;
            localStorage.setItem('username', name);
        }
    },
    persist: true // ✅ 启用持久化
});
