import {hydrateRoot} from 'react-dom/client';
import {App,routes} from './app.jsx';

const path=location.pathname.replace(/index\.html$/,'').replace(/\/?$/,'/');
const route=routes.get(path);
if(route)hydrateRoot(document.getElementById('root'),<App route={route}/>);
