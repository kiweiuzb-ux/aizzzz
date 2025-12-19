// ===== GITHUB PUSH FUNCTION =====
// NOTE: Token should NOT be stored in client-side code (security risk!)
// Instead, use a backend server or GitHub Actions workflow
// For now, we'll prompt user to provide token at runtime

async function pushToGitHub() {
    const token = prompt('GitHub Personal Access Token kiriting:\n\n(data/anime.json uchun push qilish uchun)');
    if (!token) return;
    
    try {
        if (typeof showToast === 'function') {
            showToast('⏳ GitHub ga yuborish...', 'info');
        }
        
        const GITHUB_REPO = "kiweiuzb/kiwei-uz";
        const GITHUB_FILE_PATH = "anime.json";
        
        const data = getAnimeData();
        const content = JSON.stringify(data, null, 2);
        const base64Content = btoa(unescape(encodeURIComponent(content)));
        
        console.log('GitHub API URL:', `https://api.github.com/repos/${GITHUB_REPO}/contents/${GITHUB_FILE_PATH}`);
        
        // Get current file SHA (needed for update)
        const getShaRes = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${GITHUB_FILE_PATH}`, {
            headers: { 'Authorization': `token ${token}` }
        });
        
        console.log('Get SHA response status:', getShaRes.status);
        
        if (!getShaRes.ok) {
            const errText = await getShaRes.text();
            console.error('Get SHA error response:', errText);
            throw new Error(`File SHA olinib bo'lmadi (${getShaRes.status}): ${errText}`);
        }
        
        const fileData = await getShaRes.json();
        const sha = fileData.sha;
        
        console.log('File SHA:', sha);
        
        // Update file via GitHub API
        const pushRes = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/contents/${GITHUB_FILE_PATH}`, {
            method: 'PUT',
            headers: {
                'Authorization': `token ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: `Update anime.json - ${new Date().toLocaleString('uz-UZ')}`,
                content: base64Content,
                sha: sha
            })
        });
        
        console.log('Push response status:', pushRes.status);
        
        if (pushRes.ok) {
            if (typeof showToast === 'function') {
                showToast('✅ GitHub\'ga muvaffaqiyatli yuborildi!', 'success');
            } else {
                alert('✅ GitHub\'ga muvaffaqiyatli yuborildi!');
            }
            console.log('GitHub push successful');
        } else {
            const err = await pushRes.json();
            const errMsg = err.message || 'Unknown error';
            console.error('Push error details:', err);
            if (typeof showToast === 'function') {
                showToast('❌ GitHub push xatosi: ' + errMsg, 'error');
            } else {
                alert('❌ GitHub push xatosi: ' + errMsg);
            }
        }
    } catch (e) {
        if (typeof showToast === 'function') {
            showToast('❌ Push xatosi: ' + e.message, 'error');
        } else {
            alert('❌ Push xatosi: ' + e.message);
        }
        console.error('GitHub push error:', e);
    }
}
