import { Routes } from "@angular/router";
import { RegisterComponent } from "./pages/register/register.component";
import { LoginComponent } from "./pages/login/login.component";
import { HomeComponent } from "./pages/home/home.component";
import { ProfileComponent } from "./pages/profile/profile.component";
import { LandingPageComponent } from "./pages/landing-page/landing-page.component";
import { ProductComponent } from "./pages/product/product.component";
import { ChatComponent } from "./pages/chat/chat.component";
import { FavoriteComponent } from "./pages/favorite/favorite.component";

export const routes: Routes = [
    {
        path: 'home',
        component: HomeComponent
    },
    {
        path: 'product/:id',
        component: ProductComponent
    },
    {
        path: 'chat',
        component: ChatComponent
    },
    {
        path: 'chat/:id',
        component: ChatComponent
    },
    {
        path: 'profile',
        component: ProfileComponent
    },
    {
        path: 'homepage',
        component: LandingPageComponent,
        pathMatch: 'full'
    },
    {
        path: 'favorites',
        component: FavoriteComponent
    },
    {
        path: 'login',
        component: LoginComponent
    },
    {
        path: 'register',
        component: RegisterComponent
    },
    {
        path: '',
        redirectTo: '/homepage',
        pathMatch: 'full'
    }
];