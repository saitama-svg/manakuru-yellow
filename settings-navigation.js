(function(){
  'use strict';
  document.querySelectorAll('.settings-jump187').forEach(nav=>{
    nav.addEventListener('click',event=>{
      const button=event.target.closest('button');
      if(!button||!nav.contains(button))return;
      const view=button.dataset.settingView;
      if(view){document.getElementById(view)?.click();return;}
      const target=document.getElementById(button.dataset.settingJump);
      if(!target||!nav.parentElement.contains(target))return;
      if(!target.matches('button,input,select,[tabindex]'))target.setAttribute('tabindex','-1');
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'center',behavior:'auto'});
    });
  });
})();
