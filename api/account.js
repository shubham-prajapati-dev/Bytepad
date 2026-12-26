import {storage} from '../server/storage.mjs';
import {accountHandler} from '../server/accounts.mjs';
export default accountHandler(storage);
