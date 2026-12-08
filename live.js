import { firebaseConfig, configured } from './firebase-config.js';
if (configured) {
    try {
        const { initializeApp } = await import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js');
        const { getFirestore, collection, query, where, onSnapshot } = await import('https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js');
        const db = getFirestore(initializeApp(firebaseConfig));
        onSnapshot(query(collection(db, 'projects'), where('published', '==', true)), snapshot => {
            const items = snapshot.docs.map(d => d.data());
            window.updatePortfolio(items.sort((a, b) => a.order - b.order));
        }, console.error);
    } catch (error) {
        console.error(error);
    }
}
