const FAV_KEY = 'fav_users';

initTheme();

let favs = lsGet(FAV_KEY, {}); // { [id]: true }

function renderStar(id){
  const isFav = !!favs[id];
  return `<span class="star ${isFav?'fav':''}" data-id="${id}" title="fav">${isFav?'★':'☆'}</span>`;
}

function openView(user){
  const html = `
    <div class="row"><label>Name</label><div>${user.name}</div></div>
    <div class="row"><label>Username</label><div>${user.username}</div></div>
    <div class="row"><label>Email</label><div>${user.email}</div></div>
    <div class="row"><label>Phone Number</label><div>${user.phone}</div></div>
    <div class="row"><label>Company Name</label><div>${user.company?.name || ''}</div></div>
    <div class="row"><label>Address</label><div>${user.address?.city||''}, ${user.address?.street||''}</div></div>
    <div class="row"><label>Website</label><a href="http://${user.website}" target="_blank">${user.website}</a></div>
  `;
  $('#viewContent').html(html);
  $('#viewModal').addClass('active').fadeIn(120);
}
function closeView(){ $('#viewModal').removeClass('active').fadeOut(120); }

function openEdit(user) {
  $('#editId').val(user.id);
  $('#editName').val(user.name);
  $('#editUsername').val(user.username);
  $('#editEmail').val(user.email);
  $('#editPhone').val(user.phone);
  $('#editCompany').val(user.company?.name || '');
  $('#editCity').val(user.address?.city || '');
  $('#editStreet').val(user.address?.street || '');
  $('#editWebsite').val(user.website);
  $('#editModal').addClass('active').fadeIn(120);
}

function closeEdit() { $('#editModal').removeClass('active').fadeOut(120); }

$(async function(){
  showLoader();
  try{
    const users = await fetch(API.users).then(r=>r.json());

    const table = $('#usersTable').DataTable({
      data: users,
      columns: [
        { data: 'id', render: (d)=>renderStar(d), orderable:false },
        { data: 'id' },
        { data: 'name' },
        { data: 'username' },
        { data: 'email' },
        { data: 'company.name', render: (_,__,row)=> row.company?.name || '' },
        { data: null, orderable:false, render: (_, __, row) => {
            return `
              <button class="btn" data-action="view" data-id="${row.id}">View</button>
              <button class="btn success" data-action="edit" data-id="${row.id}">Edit</button>
              <button class="btn danger" data-action="delete" data-id="${row.id}">Del</button>
            `;
        }}
      ],
      lengthMenu: [ [5, 10, 25, 50, 100], [5, 10, 25, 50, 100] ],
      pageLength: 10
    });

    // Star toggle
    $('#usersTable tbody').on('click', 'span.star', function(){
      const id = $(this).data('id');
      favs[id] = !favs[id];
      lsSet(FAV_KEY, favs);
      $(this).toggleClass('fav').text(favs[id] ? '★' : '☆');
      toastr.info(favs[id] ? 'Added to Favourites' : 'Removed from Favourites');
    });

    // Actions
    $('#usersTable tbody').on('click', 'button', function(){
      const action = $(this).data('action');
      const id = $(this).data('id');
      const rowData = table.row($(this).closest('tr')).data();

      if(action === 'view'){
        openView(rowData);
      }
      if(action === 'edit'){
        openEdit(rowData);
        // toastr.success('Updates saved (Locally)');
      }
      if(action === 'delete'){
        if(confirm('Are you sure you want to delete this user?')){
          table.row($(this).closest('tr')).remove().draw(false);
          toastr.warning('User been deleted (locally)');
        }
      }
    });

    $('#editForm').on('submit', function(e){
      e.preventDefault();
      const id = $('#editId').val();
      const row = table.row($(`#usersTable button[data-id="${id}"][data-action="edit"]`).closest('tr'));
      const rowData = row.data();

      rowData.name = $('#editName').val();
      rowData.username = $('#editUsername').val();
      rowData.email = $('#editEmail').val();
      rowData.phone = $('#editPhone').val();
      rowData.company = { name: $('#editCompany').val() };
      rowData.address = { city: $('#editCity').val(), street: $('#editStreet').val() };
      rowData.website = $('#editWebsite').val();

      row.data(rowData).draw(false);
      toastr.success('User updated (locally)');
      closeEdit();
    });

    // toastr.success('Loaded Users Successfully');
  }catch(e){
    console.error(e);
    toastr.error('Failed to Load Users');
  }finally{
    hideLoader();
  }
});

