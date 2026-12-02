"use strict";
/* Use only the configured US Associates tag; no guessed IDs or price claims. */
(function(){
  const form=document.getElementById("usSearch");
  if(!form)return;
  const query = form.querySelector('input[name="k"]');
  document.querySelectorAll(".intent-search-preset[data-search]").forEach(function(button){
    button.addEventListener("click",function(){
      if(!query)return;
      query.value=button.dataset.search||"";
      query.focus();
    });
  });
  form.addEventListener("submit",function(){
    const tags=window.DEALLENS_AFFILIATE_TAGS||{};
    const enabled=window.DEALLENS_ENABLED_AFFILIATE_MARKETS?.US===true;
    const tag=enabled&&typeof tags.US==="string"?tags.US.trim():"";
    let field=form.querySelector('input[name="tag"]');
    if(!/^[a-z0-9][a-z0-9-]{1,48}-20$/i.test(tag)){if(field)field.remove();return;}
    if(!field){field=document.createElement("input");field.type="hidden";field.name="tag";form.appendChild(field);}
    field.value=tag;
    // The tag is a configuration value, not proof of Associates approval.
  });
})();
