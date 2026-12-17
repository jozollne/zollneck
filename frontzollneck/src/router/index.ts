import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/AuthStore';
import HomePage from '../components/HomePages/HomePage.vue'
import AuthPage from '../components/Auth/AuthPage.vue'
import FileConvertor from '../components/Files/FileConvertor.vue'
import YoutubeVideoConvertor from '../components/Youtube/YoutubeVideoConvertor.vue'
import TestPageVue from '@/components/TestPage.vue';
import SecretPageVue from '@/components/Auth/SecretPage.vue';
import { useRouterStore } from '@/stores/RouterStore';
import { useToast } from 'primevue/usetoast';
import cloud from '../components/Files/CloudPage.vue'
import takeScreenshotPage from '@/components/takescreenshot/takeScreenshotPage.vue';
import Minecraft from '@/components/Minecraft/MinecraftPage.vue'
import Ark from '@/components/Ark/ArkPage.vue'
import PortfolioPage from '@/components/HomePages/PortfolioPage.vue';
import Poker from '@/components/Poker/PokerPage.vue';
import passwordGeneratorPage from '../components/PasswordGenerator/passwordGenerator.vue';
import SharedLinkPage from '@/components/Files/SharedLinkPage.vue';
import Bucketlist from '@/components/Bucketlist/BucketlistPage.vue';


const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomePage,
    },
    {
      path: '/cv',
      name: 'portfolio',
      component: PortfolioPage,
    },
    {
      path: '/auth',
      name: 'auth',
      component: AuthPage,
      beforeEnter: async (to, from, next) => {
        const authStore = useAuthStore();
        if (await authStore.checkUserToken()) {
          next({ name: 'home' });
        } else {
          next();
        }
      }
    },
    {
      path: '/testingstuff',
      name: 'test',
      component: TestPageVue,
      meta: { requiresAuth: false }
    },
    {
      path: '/apps/takeScreenshotPage',
      name: 'screenshot',
      component: takeScreenshotPage,
      meta: { requiresAuth: false }
    },
    {
      path: '/apps/file-convertor',
      name: 'fileConvertor',
      component: FileConvertor,
      meta: { requiresAuth: false }
    },
    {
      path: '/apps/password',
      name: 'passwordGenerator',
      component: passwordGeneratorPage,
      meta: { requiresAuth: false }
    },
    {
      path: '/apps/youtube-video-convertor',
      name: 'youtubeVideo',
      component: YoutubeVideoConvertor,
      meta: { requiresAuth: false }
    },
    {
      path: '/f0a9f6ba-1d06-4678-b6af-89df03618e66',
      name: 'f0a9f6ba-1d06-4678-b6af-89df03618e66',
      component: SecretPageVue,
      meta: { requiresAuth: true }
    },
    {
      path: '/apps/cloud/:id([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})',
      name: 'sharedLink',
      component: SharedLinkPage,
      meta: { requiresAuth: false }
    },
    {
      path: '/apps/cloud/:subPath(.*)?',
      name: 'cloud',
      component: cloud,
      meta: { requiresAuth: true, roles: ['cloud'] }
    },
    {
      path: '/apps/minecraft',
      name: 'minecraft',
      component: Minecraft,
      meta: { requiresAuth: true }
    },
    {
      path: '/apps/ark',
      name: 'ark',
      component: Ark,
      meta: { requiresAuth: true }
    },
    {
      path: '/apps/poker',
      name: 'poker',
      component: Poker,
      meta: { requiresAuth: false }
    },
    {
      path: '/apps/bucketlist',
      name: 'bucketlist',
      component: Bucketlist,
      meta: { requiresAuth: true, roles: ['bucketlist'] }
    },
  ]
})

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore();
  const functionStore = useRouterStore();
  const toast = useToast();

  if (to.name !== 'auth') {
    functionStore.oldRoute = to.path;
  }

  if (to.matched.some(record => record.meta.requiresAuth)) {
    await authStore.checkUserToken();

    if (!authStore.isAuthenticated) {
      toast.add({
        severity: 'warn',
        summary: 'Authentifizierung erforderlich',
        detail: `Für den Zugriff auf "${functionStore.oldRoute}" ist eine Authentifizierung erforderlich.`,
        life: 3000
      });
      next({ name: 'auth' });
      return;
    }

    const requiredRoles = to.meta.roles as string[] | undefined;
    if (
      Array.isArray(requiredRoles) &&
      !authStore.userRoles.some(role => requiredRoles.includes(role))
    ) {
      if (to.name === 'poker') {
        next();
        return;
      }

      toast.add({
        severity: 'error',
        summary: 'Zugriff verweigert',
        detail: `Du hast keine Berechtigung, auf "${functionStore.oldRoute}" zuzugreifen.`,
        life: 4000,
      });
      next(false);
      return;
    }
    next();
  } else {
    next();
  }
});

export default router;