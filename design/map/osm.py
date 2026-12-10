# Load the cached OSM tiles (osm_*.xml) into nodes {id:(lat,lon)} and ways [(tags, [(lat,lon)...])].
import glob, xml.etree.ElementTree as ET
def load():
    nodes, ways, named = {}, {}, []
    for f in glob.glob('osm_*.xml'):
        r = ET.parse(f).getroot()
        for n in r.iter('node'):
            nodes[n.get('id')] = (float(n.get('lat')), float(n.get('lon')))
            t = {k.get('k'): k.get('v') for k in n.iter('tag')}
            if 'name' in t: named.append((t, nodes[n.get('id')]))
        for w in r.iter('way'):
            ways[w.get('id')] = ({k.get('k'): k.get('v') for k in w.iter('tag')}, [nd.get('ref') for nd in w.iter('nd')])
    out = [(t, [nodes[i] for i in refs if i in nodes]) for t, refs in ways.values()]
    return out, named
