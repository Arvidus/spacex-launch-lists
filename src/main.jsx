import React from 'react';
import { createRoot } from 'react-dom/client';

import { Provider } from 'react-redux';
import { legacy_createStore as createStore } from 'redux';

import reducers from './redux/reducers/ReducerIndex';
import App from './components/App';

import './indexStyle.css';

createRoot(document.querySelector('#root')).render(
    <Provider store={createStore(reducers)}>
        <App />
    </Provider>
);
