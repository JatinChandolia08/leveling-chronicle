import { useState } from 'react';
import { Item } from '@/types/game';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sword, Shield, FlaskConical, Gem, Star, Check } from 'lucide-react';

interface InventoryProps {
  items: Item[];
  onEquip: (itemId: string) => void;
}

const typeIcons: Record<string, React.ElementType> = {
  weapon: Sword,
  armor: Shield,
  potion: FlaskConical,
  artifact: Gem,
};

const rarityColors: Record<string, string> = {
  common: 'border-muted-foreground/30 bg-muted/30',
  uncommon: 'border-accent/50 bg-accent/10',
  rare: 'border-primary/50 bg-primary/10',
  epic: 'border-secondary/50 bg-secondary/10',
  legendary: 'border-gold/50 bg-gold/10 animate-pulse-subtle',
};

const rarityTextColors: Record<string, string> = {
  common: 'text-muted-foreground',
  uncommon: 'text-accent',
  rare: 'text-primary',
  epic: 'text-secondary',
  legendary: 'text-gold',
};

export const Inventory = ({ items, onEquip }: InventoryProps) => {
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);

  const ItemSlot = ({ item }: { item: Item }) => {
    const Icon = typeIcons[item.type] || Gem;
    
    return (
      <button
        onClick={() => setSelectedItem(item)}
        className={`relative p-3 rounded-xl border transition-all hover:scale-105 ${rarityColors[item.rarity]}`}
      >
        <Icon className={`w-6 h-6 ${rarityTextColors[item.rarity]}`} />
        {item.quantity > 1 && (
          <span className="absolute -top-1 -right-1 bg-background border border-border rounded-full px-1.5 py-0.5 text-[10px] font-mono">
            {item.quantity}
          </span>
        )}
        {item.equipped && (
          <span className="absolute -bottom-1 -right-1 bg-accent rounded-full p-0.5">
            <Check className="w-3 h-3 text-accent-foreground" />
          </span>
        )}
      </button>
    );
  };

  const EmptySlot = () => (
    <div className="p-3 rounded-xl border border-dashed border-border/30 bg-muted/10">
      <div className="w-6 h-6" />
    </div>
  );

  // Create a grid with empty slots
  const gridItems = [...items];
  const emptySlots = Math.max(0, 12 - items.length);

  return (
    <div className="glass-card rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-foreground">
          Inventory
        </h2>
        <span className="text-xs text-muted-foreground">
          {items.length}/12
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {gridItems.map(item => (
          <ItemSlot key={item.id} item={item} />
        ))}
        {Array.from({ length: emptySlots }).map((_, i) => (
          <EmptySlot key={`empty-${i}`} />
        ))}
      </div>

      {/* Item Detail Dialog */}
      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent className="glass-panel border-border/50 max-w-sm">
          {selectedItem && (
            <>
              <DialogHeader>
                <DialogTitle className={`font-display flex items-center gap-2 ${rarityTextColors[selectedItem.rarity]}`}>
                  {(() => {
                    const Icon = typeIcons[selectedItem.type];
                    return <Icon className="w-5 h-5" />;
                  })()}
                  {selectedItem.name}
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded text-xs font-medium capitalize ${rarityColors[selectedItem.rarity]} ${rarityTextColors[selectedItem.rarity]}`}>
                    {selectedItem.rarity}
                  </span>
                  <span className="px-2 py-1 rounded text-xs font-medium bg-muted text-muted-foreground capitalize">
                    {selectedItem.type}
                  </span>
                </div>

                {selectedItem.statBoosts && (
                  <div className="p-3 rounded-lg bg-muted/30 border border-border/50">
                    <p className="text-xs text-muted-foreground mb-2">Stat Bonuses:</p>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(selectedItem.statBoosts).map(([stat, value]) => (
                        <span key={stat} className="text-sm text-accent font-mono">
                          +{value} {stat.toUpperCase()}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedItem.effect && (
                  <p className="text-sm text-muted-foreground">
                    {selectedItem.effect}
                  </p>
                )}

                {(selectedItem.type === 'weapon' || selectedItem.type === 'armor') && (
                  <Button
                    onClick={() => {
                      onEquip(selectedItem.id);
                      setSelectedItem(null);
                    }}
                    className="w-full"
                    variant={selectedItem.equipped ? "outline" : "default"}
                  >
                    {selectedItem.equipped ? 'Unequip' : 'Equip'}
                  </Button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {items.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-4">
          Your inventory is empty. Defeat bosses to earn items!
        </p>
      )}
    </div>
  );
};
