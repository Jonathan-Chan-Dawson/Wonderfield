import AsyncStorage from '@react-native-async-storage/async-storage';
import { library, type World } from '@/worlds/model';
const key = 'wonderfield.v1';
export async function readLibrary() {
  return library.parse(JSON.parse((await AsyncStorage.getItem(key)) ?? '[]'));
}
// Serialize full snapshots so an older gesture cannot overwrite a later completion.
let writes = Promise.resolve();
export function writeLibrary(worlds: World[]) {
  writes = writes
    .catch(() => {})
    .then(() =>
      AsyncStorage.setItem(key, JSON.stringify(library.parse(worlds))),
    );
  return writes;
}
