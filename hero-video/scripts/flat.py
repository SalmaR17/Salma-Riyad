import sys; from PIL import Image; import numpy as np, cv2
im=cv2.imread(sys.argv[1],-1).astype(float)/65535; al=im[...,3:]; bg=np.array([0xF3,0xF6,0xF7])/255
cv2.imwrite(sys.argv[2],((im[...,:3]*al+bg*(1-al))*255+.5).astype('uint8'))
