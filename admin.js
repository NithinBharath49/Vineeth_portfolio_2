import { firebaseConfig, configured, adminUid } from './firebase-config.js';
import { initialProjects, categories } from './projects.js';
const $ = id => document.getElementById(id);
const message = text => $('status').textContent = text;
async function start() {
    if (!configured || !adminUid) {
        message('Firebase setup required. Follow README.md before signing in.');
        return;
    }
    const { initializeApp } = await import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js');
    const { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } = await import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js');
    const { getFirestore, collection, doc, setDoc, deleteDoc, onSnapshot, getDocs, writeBatch } = await import('https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js');
    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const db = getFirestore(app);
    const ref = collection(db, 'projects');
    let editing = null;
    let unsubscribe;
    for (const category of categories) $('category').add(new Option(category, category));
    function reset() {
        editing = null;
        $('editor').reset();
    }
    $('reset').onclick = reset;
    $('login').onsubmit = async event => {
        event.preventDefault();
        try { await signInWithEmailAndPassword(auth, $('email').value, $('password').value); }
        catch { message('Sign-in failed. Check your credentials.'); }
    };
    $('logout').onclick = () => signOut(auth);
    onAuthStateChanged(auth, user => {
        unsubscribe?.();
        $('dashboard').hidden = true;
        $('items').replaceChildren();
        $('login').hidden = Boolean(user);
        if (!user) { message('Sign in to manage your portfolio.'); return; }
        if (user.uid !== adminUid) { signOut(auth); return; }
        $('dashboard').hidden = false;
        message('Signed in.');
        unsubscribe = onSnapshot(ref, snapshot => {
            $('items').replaceChildren();
            for (const item of snapshot.docs) {
                const p = item.data();
                const row = document.createElement('div');
                row.className = 'glass tile admin-item';
                const title = document.createElement('strong');
                title.textContent = p.title + (p.published ? '' : ' (hidden)');
                const edit = document.createElement('button');
                edit.className = 'pill glass';
                edit.textContent = 'Edit';
                edit.onclick = () => {
                    editing = item.id;
                    $('url').value = 'https://www.youtube.com/watch?v=' + p.videoId;
                    $('title').value = p.title;
                    $('category').value = p.category;
                    $('order').value = p.order;
                    $('published').checked = p.published;
                    $('editor').scrollIntoView();
                };
                const remove = document.createElement('button');
                remove.className = 'pill glass';
                remove.textContent = 'Delete';
                remove.onclick = async () => {
                    if (confirm('Delete this project?')) {
                        try { await deleteDoc(item.ref); message('Deleted.'); }
                        catch (error) { message(error.message); }
                    }
                };
                row.append(title, edit, remove);
                $('items').append(row);
            }
        }, error => message(error.message));
    });
    function videoId(value) {
        const u = new URL(value);
        const host = u.hostname.toLowerCase();
        if (host === 'youtu.be') return u.pathname.split('/')[1];
        if (['youtube.com','www.youtube.com','m.youtube.com'].includes(host)) {
            return u.searchParams.get('v') || (/^\/(shorts|embed)\//.test(u.pathname) ? u.pathname.split('/')[2] : '');
        }
        return '';
    }
    $('editor').onsubmit = async event => {
        event.preventDefault();
        try {
            const id = videoId($('url').value.trim());
            if (!/^[\w-]{11}$/.test(id)) throw Error('Enter a valid YouTube URL.');
            const title = $('title').value.trim();
            if (!title) throw Error('Enter a title.');
            await setDoc(doc(ref, editing || id), {
                videoId: id,
                title,
                category: $('category').value,
                order: Number($('order').value),
                published: $('published').checked
            });
            reset();
            message('Project saved.');
        } catch (error) { message(error.message); }
    };
    $('seed').onclick = async () => {
        try {
            if (!(await getDocs(ref)).empty) throw Error('Database is not empty.');
            const batch = writeBatch(db);
            for (const p of initialProjects) batch.set(doc(ref,p.videoId),p);
            await batch.commit();
            message('Six initial projects imported. Edit their titles and categories.');
        } catch (error) { message(error.message); }
    };
}
start().catch(error => message(error.message));
