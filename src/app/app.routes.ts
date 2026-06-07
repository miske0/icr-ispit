import { Routes } from '@angular/router';
import { Home } from './home/home';
import { About } from './about/about';
import { Login } from './login/login';
import { ToyComponent } from './toys/toy';
import { Profile } from './profile/profile';

export const routes: Routes = [
    { path: '', title: 'Home', component: Home },
    { path: 'about', title: 'About', component: About },
    { path: 'login', title: 'Login', component: Login }, 
    { path: 'toy/:path', title: 'Toy', component: ToyComponent },          
    { path: 'profile', title: 'User Profile', component: Profile },
    { path: '**', redirectTo: '' }
]
