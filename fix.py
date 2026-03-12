import re

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

count_html = content.count('<html')
print('Found HTML tags:', count_html)

start_idx = content.find('<!DOCTYPE html>')
end_idx = content.find('</html>') + 7

if start_idx != -1 and end_idx != -1:
    valid_html = content[start_idx:end_idx]
    
    # Remove all style blocks
    without_style = re.sub(r'<style>.*?</style>', '', valid_html, flags=re.DOTALL)
    
    # Remove all script blocks except if they have src already
    without_script = re.sub(r'<script.*?>.*?</script>', lambda m: '' if 'src=' not in m.group(0) else m.group(0), without_style, flags=re.DOTALL)

    # Insert link and script at standard places if they dont exist
    if 'style.css' not in without_script:
        without_script = without_script.replace('</title>', '</title>\n  <link rel=\"stylesheet\" href=\"style.css\">')
    
    if 'script.js' not in without_script:
        without_script = without_script.replace('</body>', '  <script src=\"script.js\"></script>\n</body>')

    with open('index.html', 'w', encoding='utf-8') as f:
        f.write(without_script)
        
    print('Cleaned index.html! New file size:', len(without_script))
else:
    print('Failed to find html bounds')
