# Run with the site's existing Jekyll bundle against a clean build.
require 'nokogiri'
root = File.expand_path(ARGV[0] || '_site')
doc = Nokogiri::HTML5(File.read(File.join(root, 'apps-kit/index.html')), max_errors: 12)
abort doc.errors.join("\n") unless doc.errors.empty?

def check_scope(scope, root, label)
  ids = scope.css('[id]').map { |node| node['id'] }
  abort "[#{label}] Duplicate ID: #{ids.tally.select { |_, n| n > 1 }}" unless ids.uniq.size == ids.size
  %w[aria-controls aria-labelledby aria-describedby for data-open-sheet data-open-modal].each do |key|
    scope.css("[#{key}]").each do |node|
      node[key].split.each { |id| abort "[#{label}] Unresolved #{key}=#{id}" unless ids.include?(id) }
    end
  end

  scope.css('[href], [src]').each do |node|
    url = node['href'] || node['src']
    next if url.nil? || url.empty?
    if url.start_with?('#')
      abort "[#{label}] Unresolved fragment #{url}" unless ids.include?(url.delete_prefix('#'))
    elsif url.start_with?('/')
      file = File.join(root, url)
      file = File.join(file, 'index.html') if File.directory?(file)
      abort "[#{label}] Missing asset or destination: #{url}" unless File.file?(file)
    end
  end

  lists = scope.css('[data-app-tabs]')
  lists.each do |list|
    abort "[#{label}] Tablist missing role=tablist" unless list['role'] == 'tablist'
    abort "[#{label}] Tablist missing accessible name" unless list['aria-label'] || list['aria-labelledby']
    tabs = list.css('[role=tab]')
    abort "[#{label}] Expected a single active tab" unless tabs.count { |tab| tab['aria-selected'] == 'true' } == 1
    tabs.each do |tab|
      panel = scope.at_css("##{tab['aria-controls']}")
      active = tab['aria-selected'] == 'true'
      abort "[#{label}] Mismatched panel for #{tab['id']}" unless panel && panel['role'] == 'tabpanel' && panel['aria-labelledby'] == tab['id']
      abort "[#{label}] Check initial state for #{tab['id']}" unless panel.key?('hidden') != active && tab['tabindex'].to_i == (active ? 0 : -1)
    end
  end

  scope.css('input[required]').each do |inp|
    abort "[#{label}] Required input #{inp['id']} missing aria-describedby" unless inp['aria-describedby']
  end

  [ids.size, lists.size]
end

main_ids, main_lists = check_scope(doc, root, 'main')
abort 'Missing tab examples' if main_lists == 0

tpl_count = 0
doc.css('template').each do |tpl|
  tpl_count += 1
  frag = Nokogiri::HTML5.fragment(tpl.inner_html)
  check_scope(frag, root, "template##{tpl['id'] || tpl_count}")
end

puts "Checked #{main_ids} unique IDs, #{tpl_count} live templates, gallery references and #{main_lists} tab lists."
