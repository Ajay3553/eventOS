import BusinessIcon from '@mui/icons-material/Business';
import {
    Alert,
    Avatar,
    Box,
    CircularProgress,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography
} from '@mui/material';
import { useEffect, useState } from 'react';
import { leaderboardService } from '../../services';

const OrganizationLeaderboard = () => {
  const [orgData, setOrgData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrganizationLeaderboard = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const data = await leaderboardService.getOrganizationLeaderboard();
        setOrgData(data);
      } catch (err) {
        console.error('Error fetching organization leaderboard:', err);
        setError(err.message || 'Failed to load organization leaderboard');
      } finally {
        setLoading(false);
      }
    };

    fetchOrganizationLeaderboard();
  }, []);

  // Function to get color based on rank
  const getRankColor = (index) => {
    switch (index) {
      case 0: return '#FFD700'; // Gold
      case 1: return '#C0C0C0'; // Silver
      case 2: return '#CD7F32'; // Bronze
      default: return '#1976d2'; // Default blue
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" my={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ my: 2 }}>
        {error}
      </Alert>
    );
  }

  if (!orgData || orgData.length === 0) {
    return (
      <Alert severity="info" sx={{ my: 2 }}>
        No organization leaderboard data available yet.
      </Alert>
    );
  }

  return (
    <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
      <Box display="flex" alignItems="center" mb={3}>
        <BusinessIcon sx={{ mr: 1, color: 'primary.main' }} />
        <Typography variant="h5" component="h2">
          Organization Leaderboard
        </Typography>
      </Box>
      
      <TableContainer>
        <Table aria-label="organization leaderboard table">
          <TableHead>
            <TableRow>
              <TableCell>Rank</TableCell>
              <TableCell>Organization</TableCell>
              <TableCell align="right">Total Score</TableCell>
              <TableCell align="right">Participants</TableCell>
              <TableCell align="right">Events</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orgData.map((org, index) => (
              <TableRow 
                key={org.organization || index}
                sx={{
                  '&:nth-of-type(odd)': { backgroundColor: 'action.hover' },
                  '&:hover': { backgroundColor: 'action.selected' },
                  ...(index < 3 && { backgroundColor: `${getRankColor(index)}10` })
                }}
              >
                <TableCell>
                  <Box display="flex" alignItems="center">
                    <Avatar 
                      sx={{ 
                        width: 30, 
                        height: 30, 
                        bgcolor: getRankColor(index),
                        fontSize: '0.875rem',
                        fontWeight: 'bold',
                        mr: 1
                      }}
                    >
                      {index + 1}
                    </Avatar>
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography fontWeight={index < 3 ? 'bold' : 'normal'}>
                    {org.organization}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <Typography 
                    fontWeight="bold" 
                    color={index < 3 ? getRankColor(index) : 'inherit'}
                  >
                    {org.totalScore}
                  </Typography>
                </TableCell>
                <TableCell align="right">{org.participantCount}</TableCell>
                <TableCell align="right">{org.eventCount}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
};

export default OrganizationLeaderboard;
