initTheme();

let postsAll = [];   // original from API
let postsLocal = []; // created/edited/deleted locally {id,title,body,userId,_local:true}
let editingId = null;

let localIdCounter = -1;

function getNextLocalId() {
  return localIdCounter--;
}

function openPostModal(post){
  $('#postModal').addClass('active').fadeIn(120);
  if(post){
    $('#postModalTitle').text('Edit Post');
    $('#pTitle').val(post.title);
    $('#pBody').val(post.body);
    $('#pUserId').val(post.userId || '');
    editingId = post.id;
  }else{
    $('#postModalTitle').text('Add Post');
    $('#pTitle').val('');
    $('#pBody').val('');
    $('#pUserId').val('');
    editingId = null;
  }
}
function closePostModal(){ $('#postModal').removeClass('active').fadeOut(120); }

function getAllPostsMerged(){
  // Merge API posts with local mutations: create, edit, delete (local)
  const deletedIds = new Set(postsLocal.filter(p=>p._deleted).map(p=>p.id));
  const edits = new Map(postsLocal.filter(p=>p._edited && !p._deleted).map(p=>[p.id,p]));
  const creations = postsLocal.filter(p=>p._created && !p._deleted);

  const merged = postsAll
    .filter(p=>!deletedIds.has(p.id))
    .map(p=> edits.get(p.id) ? {...p, ...edits.get(p.id)} : p);

  return [...creations, ...merged];
}

function renderPosts(list){
  const $container = $('#posts');
  $container.empty();
  list.forEach(p=>{
    const $el = $(`
      <div class="post animate__animated animate__fadeInUp" data-id="${p.id}">
        <div class="title">${escapeHtml(p.title)}</div>
        <div class="meta">id: ${p.id} • userID: ${p.userId || '-'} ${p._created ? '• (local)' : ''}</div>
        <div class="body">${escapeHtml(p.body)}</div>
        <div class="actions">
          <button class="btn" data-action="comments">Show Comments</button>
          <button class="btn success" data-action="edit">Edit</button>
          <button class="btn danger" data-action="delete">Delete</button>
        </div>
        <div class="comments" style="display:none"></div>
      </div>
    `);
    $container.append($el);
  });
}

function escapeHtml(str){ return (str||'').replace(/[&<>"']/g, m=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;' }[m])); }

function searchAndRender(){
  const q = $('#searchInput').val().toLowerCase();
  const merged = getAllPostsMerged();
  const filtered = merged.filter(p=> (p.title||'').toLowerCase().includes(q) || (p.body||'').toLowerCase().includes(q));
  renderPosts(filtered);
}

$(async function(){
  showLoader();
  try{
    postsAll = await fetch(API.posts).then(r=>r.json());
    searchAndRender();
    // toastr.success('Sucessfully loaded posts');
  }catch(e){
    console.error(e);
    toastr.error('Error in loading posts');
  }finally{
    hideLoader();
  }

  $('#searchInput').on('input', searchAndRender);

  $('#btnOpenNew').on('click', ()=> openPostModal(null));

  $('#btnSavePost').on('click', ()=>{
    const title = $('#pTitle').val().trim();
    const body = $('#pBody').val().trim();
    const userId = Number($('#pUserId').val()) || undefined;
    if(!title || !body){ toastr.warning('Please Enter Title and Body'); return; }

    if(editingId){ // edit existing (local)
      const existingIdx = postsLocal.findIndex(p=>p.id===editingId);
      if(existingIdx>=0){
        postsLocal[existingIdx] = { ...postsLocal[existingIdx], title, body, userId, _edited:true };
      }else{
        postsLocal.push({ id: editingId, title, body, userId, _edited:true });
      }
      toastr.success('Sucessfully Edited the post (locally)');
    }else{ 
      // create local with temporary id (negative to avoid collisions)
      // const tempId = -(Date.now());
      const tempId = getNextLocalId();
      postsLocal.push({ id: tempId, title, body, userId, _created:true });
      toastr.success('Successfully added the post');
    }
    closePostModal();
    searchAndRender();
  });

  // Post actions (comments/edit/delete)
  $('#posts').on('click', '.post .actions .btn', async function(){
    const $post = $(this).closest('.post');
    const id = Number($post.data('id'));
    const action = $(this).data('action');

    if(action==='comments'){
      const $comments = $post.find('.comments');
      if($comments.is(':visible')){ $comments.slideUp(120); return; }
      $comments.html('loading comments ...');
      $comments.slideDown(120);
      try{
        const realId = id > 0 ? id : 1; // for local created posts, just show comments for post 1 as placeholder
        const comments = await fetch(API.comments(realId)).then(r=>r.json());
        const html = comments.map(c=>`
          <div style="margin-bottom:10px">
            <div class="meta"><b>${escapeHtml(c.email)}</b> commented:</div>
            <div>${escapeHtml(c.body)}</div>
          </div>
        `).join('');
        $comments.html(html || '<div class="meta">No comments found</div>');
        // toastr.info('Successfully loaded comments');
      }catch(e){  
        console.error(e);
        toastr.error('Failed to load comments');
      }
    }

    if(action==='edit'){
      const merged = getAllPostsMerged();
      const post = merged.find(p=>p.id===id);
      openPostModal(post);
    }

    if(action==='delete'){
      if(confirm('Are you sure you want to delete this post (locally)?')){
        // If it was created locally, mark as deleted by removing from postsLocal; else mark deleted
        const idxLocal = postsLocal.findIndex(p=>p.id===id);
        if(idxLocal>=0){
          postsLocal[idxLocal]._deleted = true;
        }else{
          postsLocal.push({ id, _deleted:true });
        }
        toastr.warning('Post has been deleted sucessfully (locally)');
        searchAndRender();
      }
    }
  });
});
