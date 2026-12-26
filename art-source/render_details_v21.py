                                                                              
                                                                  
   
import bpy,math,os,json,hashlib
from mathutils import Vector
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'rendered-assets/details-v21';OUT.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.samples=64;S.cycles.use_denoising=False;S.cycles.adaptive_threshold=.035;S.render.resolution_x=S.render.resolution_y=2048;S.render.resolution_percentage=100;S.render.film_transparent=True;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.render.filter_size=.7;S.view_settings.view_transform='Standard';S.view_settings.look='Medium High Contrast';S.world.color=(.55,.55,.55)
bpy.ops.object.camera_add(location=(0,-18,31.1769145));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,0))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=17.5;S.camera=cam
bpy.ops.object.light_add(type='AREA',location=(-7,-10,16));light=bpy.context.object;light.data.energy=1800;light.data.size=8;light.rotation_euler=(Vector((0,0,0))-light.location).to_track_quat('-Z','Y').to_euler()
def mat(name,c,metal=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=.58;return m
concrete=mat('cast concrete',(.43,.45,.42));steel=mat('powder coated steel',(.30,.35,.34),.55);dark=mat('louver recess',(.08,.11,.105),.5);rim=mat('galvanized edges',(.57,.60,.56),.7);accent=mat('blue gray equipment panels',(.25,.35,.40),.5);label=mat('service markings',(.72,.67,.47));parts=[]
def box(name,pos,size,material,bevel=.015):
 bpy.ops.mesh.primitive_cube_add(size=1,location=pos);o=bpy.context.object;o.name=name;o.dimensions=size;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(material)
 if bevel:
  mod=o.modifiers.new('machined edges','BEVEL');mod.width=bevel;mod.segments=2;o.modifiers.new('weighted normals','WEIGHTED_NORMAL')
 parts.append(o);return o
                                                                                  
bpy.ops.mesh.primitive_plane_add(size=17.5,location=(0,0,.168));receiver=bpy.context.object;receiver.is_shadow_catcher=True;receiver.data.materials.append(concrete)
for group in range(3):
 for tier in [0,2,4,6]:
  if (OUT/f'detail-base-{group}-{tier}.png').exists():continue
  for o in parts:bpy.data.objects.remove(o,do_unlink=True)
  S.render.use_border=True;S.render.use_crop_to_border=False;S.render.border_min_x=.24 if group==1 else .30;S.render.border_max_x=.76 if group==1 else .70;S.render.border_min_y=.29;S.render.border_max_y=.46
  parts=[];positions=[(-1.75,-3.25),(1.75,-3.25)] if group==0 else [(-3.0,-2.92),(3.0,-2.92)] if group==1 else [(-1.23,-3.17),(1.23,-3.17)]
  for side,(x,y) in enumerate(positions):
   w=.59 if group==1 else .66;d=.49;h=.48+.025*tier;z=.17
   box('equipment plinth',(x,y,z+.055),(w+.13,d+.13,.11),concrete)
   box('shielded cabinet',(x,y,z+.11+h/2),(w,d,h),steel)
   box('service panel',(x,y-d/2-.006,z+.11+h*.52),(w*.76,.018,h*.72),accent,.009)
   for j in range(5+tier//2):box('cooling louver',(x,y-d/2-.021,z+.2+j*.041),(w*.61,.019,.016),dark,.002)
   box('gasketed top cover',(x,y,z+.12+h),(w+.035,d+.035,.045),rim,.008)
   for dx in [-1,1]:
    for dy in [-1,1]:box('anchor bolt',(x+dx*(w/2-.045),y+dy*(d/2-.045),z+.122+h),(.035,.035,.025),dark,.003)
   box('cabinet handle',(x+w*.3,y-d/2-.03,z+.25),(.028,.025,.10),rim,.003)
   box('inspection stencil',(x-w*.23,y-d/2-.025,z+.2),(.05,.022,.08),label,.002)
                                                                    
   box('conduit',(x+w*.4,y+d*.45,z+.14),(.045,.42,.055),dark,.009)
   box('junction foot',(x+w*.4,y+d*.45+.17,z+.18),(.14,.13,.12),rim,.012)
   if tier>=2:
    box('protected upper unit',(x-w*.16,y,z+h+.21),(w*.45,d*.65,.14),accent)
    for j in range(3):box('upper vent',(x-w*.16+(j-1)*.045,y-.10,z+h+.287),(.018,.13,.01),dark,.002)
   if tier>=4:
    box('sensor pedestal',(x+w*.24,y+d*.19,z+h+.24),(.10,.10,.22),steel,.008)
    box('protected telemetry head',(x+w*.24,y+d*.19,z+h+.37),(.22,.16,.09),accent,.014)
   if tier>=6:
    box('array support',(x-w*.17,y+d*.24,z+h+.39),(.045,.045,.27),rim,.003)
    box('small phased panel',(x-w*.17,y+d*.24,z+h+.54),(.25,.08,.20),accent,.015)
  name=f'detail-base-{group}-{tier}';S.render.filepath=str(OUT/(name+'.png'));bpy.ops.render.render(write_still=True);print('DETAIL',name,flush=True)
print('ALL DETAILS RENDERED',flush=True)
