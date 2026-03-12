import re

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Find the FIRST valid HTML document
start_tag = '<!DOCTYPE html>'
end_tag = '</html>'

start_idx = content.find(start_tag)
end_idx = content.find(end_tag)

if start_idx != -1 and end_idx != -1:
    # Extract only the first block
    clean_content = content[start_idx:end_idx + len(end_tag)]
    
    # Apply the user's requested video tag fixes
    # 1. Video source case sensitivity
    clean_content = clean_content.replace('me.mp4', 'Me.mp4')
    
    # 2. Add attributes if missing
    if 'disablepictureinpicture' not in clean_content:
        clean_content = clean_content.replace('id="hero-video"', 'id="hero-video" disablepictureinpicture')

    with open('index.html', 'w', encoding='utf-8') as f:
        f.write(clean_content)
    print('index.html has been successfully restored and cleaned.')
else:
    print('Error: Could not find valid HTML start or end tags.')
