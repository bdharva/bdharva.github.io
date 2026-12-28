# Run with the site's existing Jekyll bundle against a clean build.
require 'nokogiri'
root = File.expand_path(ARGV[0] || '_site')
doc = Nokogiri::HTML5(File.read(File.join(root, 'apps-kit/index.html')), max_errors: 12)
abort doc.errors.join("\n") unless doc.errors.empty?

ids = doc.css('[id]').map { |node| node['id'] }
abort "Duplicate ID: #{ids.tally.select { |_, n| n > 1 }}" unless ids.uniq.size == ids.size
%w[aria-controls aria-labelledby aria-describedby for data-open-sheet data-open-modal].each do |key|
  doc.css("[#{key}]").each do |node|
    node[key].split.each { |id| abort "Unresolved #{key}=#{id}" unless ids.include?(id) }
  end
end

doc.css('[href], [src]').each do |node|
  url = node['href'] || node['src']
  if url.start_with?('#')
    abort "Unresolved fragment #{url}" unless ids.include?(url.delete_prefix('#'))
  elsif url.start_with?('/')
    file = File.join(root, url)
    file = File.join(file, 'index.html') if File.directory?(file)
    abort "Missing gallery asset or destination: #{url}" unless File.file?(file)
  end
end

lists = doc.css('[data-app-tabs]')
abort 'Missing tab examples' if lists.empty?
lists.each do |list|
  tabs = list.css('[role=tab]')
  abort 'Expected a single active tab' unless tabs.count { |tab| tab['aria-selected'] == 'true' } == 1
  tabs.each do |tab|
    panel = doc.at_css("##{tab['aria-controls']}")
    active = tab['aria-selected'] == 'true'
    abort "Mismatched panel for #{tab['id']}" unless panel['role'] == 'tabpanel' && panel['aria-labelledby'] == tab['id']
    abort "Check initial state for #{tab['id']}" unless panel.key?('hidden') != active && tab['tabindex'].to_i == (active ? 0 : -1)
  end
end
puts "Checked #{ids.size} unique IDs, gallery references and #{lists.size} tab lists."
