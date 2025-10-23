import axios from 'axios';

const BASE_URL = 'http://192.168.0.17:8080/likes';

const likeApi = axios.create({
    baseURL: BASE_URL,
    timeout: 10000,
});

export default likeApi;